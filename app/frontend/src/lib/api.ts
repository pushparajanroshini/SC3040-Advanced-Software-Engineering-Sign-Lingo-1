/**
 * API client for making authenticated requests to FastAPI backend
 */

import { supabase } from './supabase';

class ApiClient {
  private baseUrl: string;

  constructor() {
    this.baseUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';
  }

  /**
   * Get the current session token for authenticated requests
   */
  private async getAuthToken(): Promise<string | null> {
    try {
      const { data: { session } } = await supabase.auth.getSession();
      return session?.access_token || null;
    } catch (error) {
      console.error('Error getting auth token:', error);
      return null;
    }
  }

  /**
   * Make an authenticated request to the backend
   */
  private async makeRequest(
    endpoint: string, 
    options: RequestInit = {}
  ): Promise<Response> {
    const token = await this.getAuthToken();
    
    if (!token) {
      throw new Error('No authentication token available');
    }

    const url = `${this.baseUrl}${endpoint}`;
    
    const defaultHeaders = {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`,
    };

    const response = await fetch(url, {
      ...options,
      headers: {
        ...defaultHeaders,
        ...options.headers,
      },
    });

    if (!response.ok) {
      if (response.status === 401) {
        // Token expired or invalid, redirect to login
        await supabase.auth.signOut();
        window.location.href = '/';
        throw new Error('Authentication expired');
      }
      throw new Error(`API request failed: ${response.status} ${response.statusText}`);
    }

    return response;
  }

  /**
   * GET request to protected endpoint
   */
  async get<T>(endpoint: string): Promise<T> {
    const response = await this.makeRequest(endpoint, { method: 'GET' });
    return response.json();
  }

  /**
   * POST request to protected endpoint
   */
  async post<T>(endpoint: string, data?: any): Promise<T> {
    const response = await this.makeRequest(endpoint, {
      method: 'POST',
      body: data ? JSON.stringify(data) : undefined,
    });
    return response.json();
  }

  /**
   * PUT request to protected endpoint
   */
  async put<T>(endpoint: string, data?: any): Promise<T> {
    const response = await this.makeRequest(endpoint, {
      method: 'PUT',
      body: data ? JSON.stringify(data) : undefined,
    });
    return response.json();
  }

  /**
   * DELETE request to protected endpoint
   */
  async delete<T>(endpoint: string): Promise<T> {
    const response = await this.makeRequest(endpoint, { method: 'DELETE' });
    return response.json();
  }

  // Specific API methods for your app
  async getUserProfile() {
    return this.get('/api/profile');
  }

  async getLeaderboard(page: number = 1, pageSize: number = 10) {
    return this.get(`/api/leaderboard?page=${page}&page_size=${pageSize}`);
  }

  async getMyRank() {
    return this.get('/api/leaderboard/my-rank');
  }

  async getMyData() {
    return this.get('/api/my-data');
  }

  async saveLearningProgress(progressData: {
    user_id: string;
    module: string;
    lesson: string;
    score: number;
    completed_at: string;
  }) {
    return this.post('/api/progress', progressData);
  }

  async getLearningHistory() {
    return this.get('/api/my-learning-history');
  }

  async getPublicData() {
    return this.get('/api/public-data');
  }

  /**
   * Analyze ASL sign from image
   */
  async analyzeASLSign(imageFile: File, letterRange: 'A-N' | 'O-Z', expectedLetter: string) {
    console.log('API Call - letterRange:', letterRange, 'expectedLetter:', expectedLetter);
    const formData = new FormData();
    formData.append('image', imageFile);
    formData.append('letter_range', letterRange);
    formData.append('expected_letter', expectedLetter);

    // Debug: Log form data contents
    console.log('FormData contents:');
    for (let [key, value] of formData.entries()) {
      console.log(key, ':', value);
    }

    const token = await this.getAuthToken();
    if (!token) {
      throw new Error('No authentication token available');
    }

    const response = await fetch(`${this.baseUrl}/api/asl/analyze`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${token}`,
      },
      body: formData,
    });

    if (!response.ok) {
      if (response.status === 401) {
        await supabase.auth.signOut();
        window.location.href = '/';
        throw new Error('Authentication expired');
      }
      throw new Error(`ASL analysis failed: ${response.status} ${response.statusText}`);
    }

    return response.json();
  }

  /**
   * Check ASL service health
   */
  async checkASLHealth() {
    return this.get('/api/asl/health');
  }
}

// Export singleton instance
export const apiClient = new ApiClient();
