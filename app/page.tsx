import Image from "next/image";

export default function Home() {
  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-gray-100 text-center">
      <h1 className="text-4xl font-bold text-black">Welcome!</h1>
      <p className="mt-4 text-lg text-black">We are glad to have you here.</p>
      <button className="mt-6">
        <a href="/signup" className="text-black p-3 rounded-sm bg-green-300">
          Sign Up
        </a>
      </button>
    </div>
  );
}
