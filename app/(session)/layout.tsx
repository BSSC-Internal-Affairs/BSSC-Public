import { UserProvider } from "../../context/user.context";

// Layout ini sengaja ngga ngapa-ngapain selain mount UserProvider. Dia ancestor
// bareng buat (auth) sama (protected), jadi state-nya ngga ilang pas pindah dari
// /login ke /dashboard. (public) ada di luar sini, jadi ngga kebagian context.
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
