import Image from "next/image";
import LoginBackground from "@/components/LoginBackground";
import SignupForm from "@/components/SignupForm";

export const metadata = {
  title: "Sign up | Jongbet's Auto Repair Shop",
  description: "Create your Jongbet's Auto Repair Shop account.",
};

export default function SignupPage() {
  return (
    <main className="relative isolate flex min-h-svh flex-col overflow-hidden bg-linear-67 from-black from-40% to-zinc-900">
      <LoginBackground />

      <Image
        src="/logo.svg"
        alt="Jongbet's Auto Repair Shop"
        width={396}
        height={108}
        priority
        className="mx-auto mt-6 h-auto w-56 sm:w-64 lg:absolute lg:left-[5.4%] lg:top-2 lg:mx-0 lg:mt-0 lg:w-[20.6vw] lg:max-w-[440px]"
      />

      <div className="mx-auto grid w-full max-w-[1920px] flex-1 items-center gap-8 px-5 py-8 lg:grid-cols-[minmax(0,1fr)_auto] lg:gap-12 lg:pb-[clamp(1.5rem,14svh-4rem,5.5rem)] lg:pt-[clamp(2rem,4svh,2.75rem)] lg:pl-[6.8%] lg:pr-[11.4%]">
        <section className="text-center font-display lg:self-start lg:pt-[clamp(7rem,17.5svh,12rem)] lg:text-left">
          <h1 className="leading-none">
            <span className="block text-2xl lg:text-[clamp(1.75rem,2.5vw,3rem)]">
              Welcome to
            </span>
            <span className="block text-[clamp(3.5rem,17vw,6rem)] leading-[0.85] lg:text-[clamp(4.5rem,8.33vw,10rem)] lg:leading-[0.7]">
              JONGBET’S
            </span>
            <span className="block whitespace-nowrap text-[clamp(2rem,9.5vw,3.5rem)] text-brand lg:text-[clamp(2.5rem,5.6vw-0.75rem,6rem)]">
              AUTO REPAIR SHOP
            </span>
          </h1>
          <p className="mt-1 text-lg leading-tight lg:mt-0 lg:text-[clamp(1.125rem,1.63vw,2rem)]">
            Drive with confidence. We keep you moving
          </p>
        </section>

        <SignupForm />
      </div>
    </main>
  );
}
