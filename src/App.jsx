import Topbar from "./components/topbar/Topbar";
import Intro from "./components/intro/Intro";
import Works from "./components/works/Works";
import Exploring from "./components/exploring/Exploring";
import Skills from "./components/skills/Skills"; // 1. IMPORTED
import Contact from "./components/contact/Contact";
import "./App.scss";
import {useLayoutEffect, useState} from "react";
import Menu from "./components/menu/Menu";

function App() {
  const [open, setOpen] = useState(false);

  useLayoutEffect(() => {
    const sectionId = window.location.hash.slice(1);
    document.getElementById(sectionId)?.scrollIntoView({ behavior: "instant" });
  }, []);

  return (
    <div className="app">
      <Topbar open = {open} setOpen={setOpen}/>
      <Menu open = {open} setOpen={setOpen}/>
      <main className="sections">
        <Intro/>
        <Works/>
        <Exploring/>
        <Skills/>
        <Contact/>
      </main>
    </div>
  );
}

export default App;
