import React from "react";
import Image from "next/image";

const LeftBanner: React.FC = () => {
  return (
    <section className="hidden bg-white p-6 lg:flex lg:w-1/2">
      <div className="relative flex h-full min-h-[calc(100vh-3rem)] w-full flex-col items-center justify-end overflow-hidden rounded-[24px] px-8 pb-12">
        <Image
          src="/auth/purple.svg"
          alt="Afrilang background"
          fill
          priority
          className="z-0 object-cover object-center"
        />

        <div className="relative z-10 flex w-full max-w-[340px] justify-center">
          <Image
            src="/auth/afrilang-logo.svg"
            alt="Afrilang logo"
            width={340}
            height={140}
            priority
            className="h-auto w-full object-contain"
          />
        </div>
      </div>
    </section>
  );
};

export default LeftBanner;
