import type { NextConfig } from "next";

const config: NextConfig = {
  devIndicators: false,
  allowedDevOrigins: [
    "dcb485b6dd908191884d7c586530715a--3000--preview.chatgpt.site",
    "localhost",
    "127.0.0.1",
  ],
};
export default config;
