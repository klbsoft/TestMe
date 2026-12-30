import { useState, useEffect } from "react";
import "../../../styles/animation.css";
import Image from "./Image";
import Avatar from "./Avatar";
import ActionBtn from "./ActionBtn";
import { useAssignmentState, useUpdateAssignment } from "../../../state/AssignmentStateContext";
import Completed from "./Completed";
import CheatDetector from "./CheatDetector";

export default function DescribeTheImage({
  setter,
}: {
  setter: React.Dispatch<React.SetStateAction<boolean>>;
}) {
  const { completed } = useAssignmentState();
  const [cheated, setCheatState] = useState(false);

  return (
    <CheatDetector
      enabled={!completed}
      onCheatDetected={() => {
        setCheatState(true);
      }}
    >
      {completed === true ? (
        <Completed setter={setter} />
      ) : cheated === false ? (
        <Inner />
      ) : null}
    </CheatDetector>
  );
}

function Inner() {
  const { session, unitIndex } = useAssignmentState();
  const [windowWidth, setWindowWidth] = useState(window.innerWidth);

  useEffect(() => {
    const handleResize = () => setWindowWidth(window.innerWidth);
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  const isDesktop = windowWidth > 800;

  return (
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        overflowY: "auto",
        padding: "20px",
        boxSizing: "border-box",
        gap: isDesktop ? "40px" : "5px",
      }}
    >
      <div
        style={{
          width: "100%",
          display: "flex",
          flexDirection: isDesktop ? "row" : "column",
          alignItems: "center",
          justifyContent: "center",
          gap: isDesktop ? "40px" : "5px",
        }}
      >
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            width: isDesktop ? "auto" : "100%",
            order: isDesktop ? 1 : 2,
            flexShrink: 0,
          }}
        >
          <Avatar />
          <ActionBtn />
        </div>

        <div
          style={{
            width: isDesktop ? "auto" : "100%",
            order: isDesktop ? 2 : 1,
            flexShrink: 1,
            minWidth: 0,
          }}
        >
          <Image />
        </div>
      </div>
    </div>
  );
}