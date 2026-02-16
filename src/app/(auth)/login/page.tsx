import LoginForm from "@/components/pages/login/LoginForm";
import { generateCloudfrontUrl } from "@/utils/url";

export default async function LoginPage() {
  return (
    <main className="w-full bg-gray-50 min-h-[85vh] flex items-center flex-col justify-center py-14 px-5 md:px-12">
      <div className="w-full max-w-5xl flex flex-col-reverse md:flex-row items-center justify-between">
        <div className="flex flex-col md:flex-row items-center justify-between gap-12 md:p-8 bg-white md:border shadow-lg rounded-sm w-full">
          <div className="h-[400px] flex-1 hidden md:flex">
            <video
              src={generateCloudfrontUrl(
                "/web-assets/images/banner-login-2.mp4"
              )}
              autoPlay
              muted
              loop
              playsInline
              className="w-full h-full rounded-sm object-cover"
            />
          </div>

          <div className="bg-white w-full max-w-md md:w-[400px] rounded-sm border overflow-hidden">
            <LoginForm />
          </div>
        </div>
      </div>
    </main>
  );
}
