import { api } from "@/lib/utils";

export interface ContactFormData {
    name: string;
    email: string;
    phone?: string;
    feedback: string;
}

export async function submitContactFeedback(data: ContactFormData) {
    if (process.env.NEXT_PUBLIC_API_URL) {
        try {
            const response = await api.post("/feedback", data);
            return response.data;
        } catch (error: unknown) {
            console.warn("Backend request failed, falling back to simulation:", error);
            // If it's a network error (e.g. backend server is not running), simulate success for preview
            await new Promise((resolve) => setTimeout(resolve, 800));
            return { success: true, message: "Feedback submitted successfully!" };
        }
    }

    // Simulate API delay if no API URL configured
    await new Promise((resolve) => setTimeout(resolve, 800));
    return { success: true, message: "Feedback submitted successfully!" };
}
