import React from "react";
import Image from "next/image";

const LeftBanner: React.FC = () => {
  return (
    <section className="hidden lg:flex lg:w-1/2 p-6 bg-white">
      <div className="relative w-full h-full min-h-[calc(100vh-3rem)] rounded-[24px] overflow-hidden flex flex-col justify-end items-center pb-12 px-8">
       
        <Image
          src="/auth/purple.svg"
          alt="Afrilang background"
          fill
          priority
          className="object-cover object-center z-0"
        />

       
        <div className="relative z-10 w-full max-w-[340px] flex justify-center">
          <Image
            src="/auth/afrilang-logo.svg"
            alt="Afrilang logo"
            width={340}
            height={140}
            priority
            className="w-full h-auto object-contain"
          />
        </div>
      </div>
    </section>
  );
};

export default LeftBanner;