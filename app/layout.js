export const metadata = {
  title: "ग्रंथ ज्ञान - सनातन शास्त्र एवं जीवन समाधान",
  description: "श्रीमद्भगवद्गीता, वेद, पुराण और उपनिषद पर आधारित प्रमाणिक उत्तर",
};

export default function RootLayout({ children }) {
  return (
    <html lang="hi">
      <body style={{ margin: 0, fontFamily: "system-ui, -apple-system, sans-serif", backgroundColor: "#FFF8F0", color: "#2D1B0E" }}>
        {children}
      </body>
    </html>
  );
}
