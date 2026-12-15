import DeskApp from "./desk-app";

export default function Home() {
  return (
    <main>
      <h1>Ration Desk</h1>
      <p className="intro">
        Register families, manage stock, and keep the desk register up to date.
      </p>
      <DeskApp />
    </main>
  );
}
