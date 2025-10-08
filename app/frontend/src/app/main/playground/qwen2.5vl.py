import os
from pathlib import Path
from openai import OpenAI
from dotenv import load_dotenv
import gradio as gr

# Load environment variables reliably (works regardless of working directory)
current_dir = Path(__file__).resolve().parent
env_path = current_dir / "api_key.env"
load_dotenv(dotenv_path=env_path)

# Prefer OPENROUTER_API_KEY; fallback to OPENAI_API_KEY if provided
open_router_key = os.getenv("OPENROUTER_API_KEY") or os.getenv("OPENAI_API_KEY")

if not open_router_key:
    raise RuntimeError(
        "Missing API key. Set OPENROUTER_API_KEY in api_key.env or environment."
    )

# Initialize client
client = OpenAI(
    api_key=open_router_key,
    default_headers={
        # Optional but recommended by OpenRouter for rate-limit fairness/analytics
        "HTTP-Referer": "http://localhost",  # set to your site URL if deployed
        "X-Title": "ASL Vision Model Interface",
    },
)

def analyze_image(image, letter_range):
    """Send image + letter range to Qwen2.5-VL model via OpenRouter."""
    if image is None:
        return "⚠️ Please capture or upload an image first."
    
    # set prompt based on letter range selection
    if letter_range == "A-N":
        eligible_letters = "A to N,"
    else:  # O-Z
        eligible_letters = "O to Z,"

    prompt = f"Between the letters {eligible_letters} what ASL handsign is in this image? Isolate only the hand and thumb and ignore orientation of the sign and analyze. \
    `           Your Sign Looks Like: [Letter] \
                Score: [1–3] ⭐️ (3 = great match, 1 = needs more practice) \
                Feedback: [Short, friendly note on what’s right or off - e.g., finger position, thumb placement, or hand shape.] \
                If you are not confident, then also give the second most confident letter you think it is."

    # convert Gradio image (PIL Image) to base64 for OpenRouter
    import base64
    from io import BytesIO

    buffered = BytesIO()
    image.save(buffered, format="PNG")
    img_b64 = base64.b64encode(buffered.getvalue()).decode()

    # Send request to OpenRouter
    completion = client.chat.completions.create(
        # Use a valid OpenRouter model id for Qwen 2.5 Vision Instruct
        model="gpt-5-mini-2025-08-07",
        messages=[
            {
                "role": "user",
                "content": [
                    {"type": "text", "text": prompt},
                    {
                        "type": "image_url",
                        "image_url": {"url": f"data:image/png;base64,{img_b64}"}
                    }
                ]
            }
        ]
    )
    return completion.choices[0].message.content


# Gradio Interface
with gr.Blocks(title="ASL Sign Interpreter") as demo:
    gr.Markdown("## 🤖 ASL Vision Model Interface")
    gr.Markdown("Capture an image with your webcam or upload one, then select the letter range to analyze the ASL sign.")

    with gr.Row():
        with gr.Column(scale=1):
            image_input = gr.Image(sources=["webcam", "upload", "clipboard"], label="📸 Camera/Upload/Paste Input", type="pil")
            letter_range = gr.Radio(
                choices=["A-N", "O-Z"], 
                value="A-N", 
                label="📝 Letter Range",
                info="Select which letter range to analyze"
            )
            submit_btn = gr.Button("Analyze ASL Sign", variant="primary")
        with gr.Column(scale=2):
            output_box = gr.Textbox(
                label="💬 Model Response", 
                interactive=False,
                lines=15,
                max_lines=20,
                show_copy_button=True
            )

    submit_btn.click(fn=analyze_image, inputs=[image_input, letter_range], outputs=[output_box])

if __name__ == "__main__":
    demo.launch(
        inbrowser=True,           # automatically opens in browser
        show_error=True,          # to show detailed error messages
        debug=True,               # enable debug mode for auto-reload
        share=False,              # keep it local
    )
