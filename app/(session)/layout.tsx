import { UserProvider } from "../../context/user.context";

export default function SessionLayout({
    children,
    }: Readonly<{
    children: React.ReactNode;
    }>) {

    return (
        <UserProvider>
            {children}
        </UserProvider>
    )
}
