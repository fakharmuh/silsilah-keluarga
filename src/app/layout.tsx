import ThemeRegistry from '@/theme/ThemeRegistry'; 

export const metadata = {
  title: 'Silsilah Keluarga',
  description: 'Aplikasi manajemen data keluarga',
};

export default async function RootLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const language = locale || "id";

  return (
    <html lang={language}>
      <body>
        <ThemeRegistry>
           {children}
        </ThemeRegistry>
      </body>
    </html>
  );
}