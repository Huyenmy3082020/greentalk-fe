import { DotLottieReact } from "@lottiefiles/dotlottie-react";

export const APageLoading = () => {
  return (
    <div className="flex h-screen items-center justify-center">
      <DotLottieReact
        src="/lotties/logo.lottie"
        loop
        autoplay
        style={{
          width: 300,
        }}
        speed={2}
      />
    </div>
  );
};
