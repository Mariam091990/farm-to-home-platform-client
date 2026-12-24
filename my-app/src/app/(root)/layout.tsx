import Navbar from "@/components/shared/Navbar";


export default function PublicLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    return (
        <>
            <Navbar />
            <main className="min-h-screen">{children}</main>
            
        </>
    );
}