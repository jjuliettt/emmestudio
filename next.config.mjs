/** @type {import('next').NextConfig} */
const nextConfig = {
  // la route della guida prezzi legge la firma dell'email da questo file:
  // va inclusa nella funzione anche online
  outputFileTracingIncludes: {
    "/api/price-guide": ["./public/images/email-signature.png"],
  },
  // la cartella delle foto si chiamava public/assets/REPLACE-ME, con i nomi
  // che iniziavano per REPLACE-ME_ (fino a dicembre 2026): i vecchi indirizzi,
  // magari salvati da Google, portano alla stessa foto in /photos
  async redirects() {
    return [
      {
        source: "/assets/REPLACE-ME/REPLACE-ME_:file",
        destination: "/photos/:file",
        permanent: true,
      },
    ];
  },
};

export default nextConfig;
