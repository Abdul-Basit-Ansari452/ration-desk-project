import DeskApp from "./desk-app";
import DeskNav from "./desk-nav";

export default function Home() {
  return (
    <main>
      <DeskNav />
      <h1>Ration Desk</h1>
      <p className="intro">
        Register families, manage stock, and keep the desk register up to date.
      </p>
      <DeskApp />
    </main>
  );
}
