/** @type {import('next').NextConfig} */
const nextConfig = {
  // la route della guida prezzi legge la firma dell'email da questo file:
  // va inclusa nella funzione anche online
  outputFileTracingIncludes: {
    "/api/price-guide": ["./public/images/email-signature.png"],
  },
};

export default nextConfig;
