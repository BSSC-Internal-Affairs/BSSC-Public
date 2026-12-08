import { TicketComment } from "@/model/ticket";

export default function TicketCommentBox({comment, sender}: {comment: TicketComment, sender: boolean}) {
    
    return (
        <div className={`flex flex-col ${sender ? 'justify-end' : 'justify-start'}`}>
            <div className={`w-fit max-w-3/4 p-4 rounded-lg ${sender ? 'bg-blue-500 text-white self-end' : 'bg-gray-300 text-gray-800 self-start'}`}>
                <p>{comment.username}</p>
                <p>{comment.content}</p>
            </div>
        </div>
    )
}