import { AuthenticationPage } from "./auth/auth";
import { AuthRedirect } from "@/components/AuthRedirect";

export default function Home() {
  return (
    <AuthRedirect>
      <div className="authentication-box" >
        <AuthenticationPage />
      </div>
    </AuthRedirect>
  );
}