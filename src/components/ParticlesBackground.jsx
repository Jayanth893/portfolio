import { useCallback } from "react";
import Particles from "react-tsparticles";
import { loadSlim } from "tsparticles-slim";

const ParticlesBackground = () => {
    const particlesInit = useCallback(async engine => {
        // Loads the slim version for optimal performance while maintaining core geometries
        await loadSlim(engine);
    }, []);

    return (
        <Particles
            id="tsparticles"
            init={particlesInit}
            options={{
                background: {
                    color: {
                        value: "transparent",
                    },
                },
                fpsLimit: 60,
                interactivity: {
                    events: {
                        onHover: {
                            enable: true,
                            mode: "grab",
                        },
                        onClick: {
                            enable: true,
                            mode: "push",
                        },
                        resize: true,
                    },
                    modes: {
                        grab: {
                            distance: 140,
                            links: { opacity: 0.8, color: "#06b6d4" },
                        },
                        push: {
                            quantity: 3,
                        },
                    },
                },
                particles: {
                    color: {
                        value: ["#06b6d4", "#a855f7", "#ec4899"],
                    },
                    links: {
                        color: "#a855f7",
                        distance: 150,
                        enable: true,
                        opacity: 0.3,
                        width: 1.5,
                        triangles: {
                            enable: true,
                            opacity: 0.05,
                        }
                    },
                    move: {
                        direction: "none",
                        enable: true,
                        outModes: {
                            default: "bounce",
                        },
                        random: true,
                        speed: 0.5,
                        straight: false,
                    },
                    number: {
                        density: {
                            enable: true,
                            area: 800,
                        },
                        value: 60,
                    },
                    opacity: {
                        value: { min: 0.2, max: 0.6 },
                        animation: {
                            enable: true,
                            speed: 1.5,
                            sync: false
                        }
                    },
                    shape: {
                        type: "circle",
                    },
                    size: {
                        value: { min: 1, max: 4 },
                        animation: {
                            enable: true,
                            speed: 2,
                            sync: false
                        }
                    },
                },
                detectRetina: true,
            }}
            className="fixed inset-0 w-full h-[100vh] -z-[100] mix-blend-screen pointer-events-none opacity-70"
        />
    );
};

export default ParticlesBackground;
