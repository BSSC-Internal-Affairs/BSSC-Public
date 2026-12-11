import { api } from "@/lib/utils";

export interface ContactFormData {
    name: string;
    email: string;
    phone?: string;
    feedback: string;
}

// Errors are left to the caller: a failed send must never look like a success.
export async function submitContactFeedback(data: ContactFormData) {
    const response = await api.post("/api/feedback", data);
    return response.data;
}
