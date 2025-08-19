import { SignUp } from "@clerk/clerk-react";

export const SignupPage = () => {
  return (
    <div className="w-screen h-screen overflow-hidden flex justify-center items-center relative">
      <img src="/img/bg.png" alt="" className="absolute w-full h-full object-cover opacity-20" />

      <SignUp path="/signup"/>
    </div>
  );
};
