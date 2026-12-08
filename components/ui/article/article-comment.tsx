interface ArticleCommentProps {
    author: string;
    authorImage: string;
    time: string;
    message: string;
}

export default function ArticleComment({
    author,
    authorImage,
    time,
    message,
}: ArticleCommentProps) {

    return (
        <article className="mb-3 grid grid-cols-[auto_1fr] gap-4">
            <div className="h-[45px] w-[45px] overflow-hidden rounded-full shadow-[0_8px_30px_rgb(0,0,0,0.12)]">
                <img
                    src={authorImage}
                    alt="Writer's Name"
                    className="block h-full w-full object-cover"
                />
            </div>

            <div>
                <div className="grid h-11 grid-cols-[auto_1fr] items-center gap-4">
                    <span className="font-semibold text-[1.25rem]">{author}</span>
                    <span className="text-[#666666] text-[1.25rem]">{time}</span>
                </div>

                <p className="mb-3 text-justify leading-tight text-[1.25rem]">
                    {message}
                </p>

                <div className="grid grid-flow-col auto-cols-max gap-2">
                    <button
                        type="button"
                        aria-label={`Like ${author}'s comment`}
                        className="rounded-full px-3"
                    >
                        <svg
                            className="h-4 w-4 text-[#63A4D9]"
                            viewBox="0 0 24 24"
                            fill="currentColor"
                            aria-hidden="true"
                        >
                            <path d="M22.773 7.721A4.994 4.994 0 0 0 19 6h-3.989l.336-2.041a3.037 3.037 0 0 0-5.721-1.837L7.712 6H5a5.006 5.006 0 0 0-5 5v5a5.006 5.006 0 0 0 5 5h13.3a5.024 5.024 0 0 0 4.951-4.3l.705-5a5 5 0 0 0-1.183-3.979ZM2 16v-5a3 3 0 0 1 3-3h2v11H5a3 3 0 0 1-3-3Zm19.971-4.581-.706 5A3.012 3.012 0 0 1 18.3 19H9V7.734a1 1 0 0 0 .23-.292l2.189-4.435a1.07 1.07 0 0 1 1.722-.207 1.024 1.024 0 0 1 .233.84l-.528 3.2A1 1 0 0 0 13.833 8H19a3 3 0 0 1 2.971 3.419Z" />
                        </svg>
                    </button>

                    <button
                        type="button"
                        className="inline-flex items-center gap-2 rounded-full px-3 text-[1.09375rem] font-medium"
                    >
                        <svg
                            className="h-4 w-4 text-[#63A4D9]"
                            viewBox="0 0 24 24"
                            fill="currentColor"
                            aria-hidden="true"
                        >
                            <path d="M20 0H4a4 4 0 0 0-4 4v12a4 4 0 0 0 4 4h2.9l4.451 3.763a1 1 0 0 0 1.292 0L17.1 20H20a4 4 0 0 0 4-4V4a4 4 0 0 0-4-4Zm2 16a2 2 0 0 1-2 2h-2.9a2 2 0 0 0-1.291.473L12 21.69l-3.807-3.217A2 2 0 0 0 6.9 18H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v12Z" />
                        </svg>

                        <span className="text-[#63A4D9]">Reply</span>
                    </button>

                    <button
                        type="button"
                        aria-label={`More options for ${author}'s comment`}
                        className="rounded-full px-3"
                    >
                        <svg
                            className="h-5 w-5 text-[#63A4D9]"
                            viewBox="0 0 32 32"
                            fill="currentColor"
                            aria-hidden="true"
                        >
                            <circle cx="4" cy="16" r="4" />
                            <circle cx="16" cy="16" r="4" />
                            <circle cx="28" cy="16" r="4" />
                        </svg>
                    </button>
                </div>
            </div>
        </article>
    );
}