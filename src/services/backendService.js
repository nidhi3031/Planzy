const BACKEND_URL = "http://127.0.0.1:8000";

export async function previewouting(outing){
    const response = await fetch (`${BACKEND_URL}/outings/preview`, {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify(outing)
    });

    if (!response.ok) {
        const error = await response.json();
        throw new Error(JSON.stringify(error.detail || error));
    }

    return response.json();
}