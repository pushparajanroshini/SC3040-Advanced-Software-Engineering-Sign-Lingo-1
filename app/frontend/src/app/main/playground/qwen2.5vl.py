import os
from openai import OpenAI
from dotenv import load_dotenv
import gradio as gr

# Load environment variables
load_dotenv('api_key.env')
open_router_key = os.getenv("OPENROUTER_API_KEY")

# Initialize client
client = OpenAI(
    base_url="https://openrouter.ai/api/v1",
    api_key=open_router_key,
)

def analyze_image(image, letter_range):
    """Send image + letter range to Qwen2.5-VL model via OpenRouter."""
    if image is None:
        return "⚠️ Please capture or upload an image first."
    
    # set prompt based on letter range selection
    if letter_range == "A-N":
        eligible_letters = "A, I, L, F, K"
    else:  # O-Z
        eligible_letters = "W, O, R, X, N"

    prompt = f"Between letters {eligible_letters} what ASL handsign is this? Give marks (1-3; 3 being the best and 1 being the worst) on the accuracy of the sign. Answer in the format: Letter identified - Accuracy Score. Explain briefly in one line"

    # convert Gradio image (PIL Image) to base64 for OpenRouter
    import base64
    from io import BytesIO

    buffered = BytesIO()
    image.save(buffered, format="PNG")
    img_b64 = base64.b64encode(buffered.getvalue()).decode()

    # Send request to OpenRouter
    completion = client.chat.completions.create(
        model="qwen/qwen2.5-vl-72b-instruct:free",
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
