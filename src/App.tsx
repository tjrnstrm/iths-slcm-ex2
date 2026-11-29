import { Outlet } from "react-router-dom";

export default function App() {
  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-300 antialiased">
      <div className="mx-auto max-w-2xl px-5 py-10">
        <Outlet />
      </div>
    </div>
  );
}
