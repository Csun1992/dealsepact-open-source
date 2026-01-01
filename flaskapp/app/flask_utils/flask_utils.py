import os
from typing import cast

import torch
import torchvision.transforms as T  # type:ignore
from dotenv import load_dotenv
from openai import AsyncOpenAI
from openai.types.chat import ChatCompletionMessageParam
from PIL.Image import Image
from pydantic import BaseModel
from torchvision import models  # type:ignore


class ImageRelevanceToCIMSchema(BaseModel):
    reasoning: str
    isImageRelevantToCIM: bool


def load_openai_key():
    load_dotenv()
    raw_value = os.getenv("OPENAI_API_KEY") or os.getenv("API_KEY")
    if not raw_value:
        raise ValueError("OPENAI API KEY is not found in the flask application")
    openai_api_key = raw_value.split("=", 1)[1] if "=" in raw_value else raw_value
    return openai_api_key.strip()


async def include_image_in_cim(
    image_base64_str: str, mime_type: str, filename: str, company_description: str
) -> bool:
    system_prompt = f"""
    You are an experienced graphical designer working in an investment bank. You are working on an M&A deal and helping your manager to write a Confidential Information Memorandum (CIM) for the company on sale.
    You are given an image that is scraped from the website of the company. The company website contains many random images that are irrelevant to the the company.
    # Input:
        * Company description of what the company does
        * Sections of the CIM
        * An image scraped from the website of the company
    # Your task is:
        * Use a few sentences to describe the image that is given to you
        * Review what the business is based on the company description given to you
        * Read the sections of the CIM and reason what images are relevant in each section.
        * Describe how the image is relevant or irrelevant to company and the CIM.
        * Output True if it is an image that should be used in the CIM, otherwise False.
    # Input:
        * A description of what the company does
        * Sections of the CIM
        * An image scraped from the website of the company

    # Company Description:
        {company_description}

    # Sections of the CIM:
        * Executive Summary
        * Business Overview
        * Products And Services
        * Operations
        * Sales And Marketing
        * Financial Overview
        * Market Overview
    """.strip()

    messages: list[ChatCompletionMessageParam] = [
        {"role": "system", "content": system_prompt},
        {
            "role": "assistant",
            "content": "Okay, give me the image and I will classify it for you.",
        },
        {
            "role": "user",
            "content": [
                {
                    "type": "text",
                    "text": f"This is the image with image name as {filename}:",
                },
                {
                    "type": "image_url",
                    "image_url": {
                        "url": f"data:{mime_type};base64,{image_base64_str}",
                        "detail": "low",
                    },
                },
            ],
        },
    ]
    client = AsyncOpenAI(api_key=load_openai_key())
    response = await client.beta.chat.completions.parse(
        model="gpt-4o-mini",
        messages=messages,
        response_format=ImageRelevanceToCIMSchema,
        temperature=0,
    )
    parsed_response = response.choices[0].message.parsed
    await client.close()
    if not parsed_response:
        return False
    print(parsed_response.reasoning)
    return parsed_response.isImageRelevantToCIM


def is_image_high_resolution(image: Image):
    model = models.resnet18(pretrained=True)
    model.eval()

    # Image transforms
    transform = T.Compose(
        [
            T.Resize(256),
            T.CenterCrop(224),
            T.ToTensor(),
            T.Normalize(mean=[0.485, 0.456, 0.406], std=[0.229, 0.224, 0.225]),
        ]
    )
    img_t = cast(torch.Tensor, transform(image))
    batch_t = torch.unsqueeze(img_t, 0)

    with torch.no_grad():
        out = model(batch_t)
    probabilities = torch.nn.functional.softmax(out[0], dim=0)
    top_prob, _ = torch.max(probabilities, dim=0)
    print(top_prob)
    return not top_prob.item() <= 0.2
