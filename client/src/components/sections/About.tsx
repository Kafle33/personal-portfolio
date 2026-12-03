import { motion } from "framer-motion";
import { SectionHeader } from "../layout/SectionHeader";
import { NumberTicker } from "../ui/number-ticker";
import { easing, viewportOnce } from "../../lib/animations";

/** Field-log statistics, counted up on scroll */
const missionStats = [
    { value: 3, suffix: "+", label: "Years surveying & building" },
    { value: 45071, suffix: "", label: "Buildings digitized (DMAPS)" },
    { value: 8, suffix: "+", label: "Geospatial systems shipped" },
    { value: 12, suffix: "+", label: "Certifications & trainings" },
];

export const About = () => {
    const highlights = [
        { icon: "fa-globe", text: "WebGIS Development", color: "bg-primary/10 text-primary" },
        { icon: "fa-satellite-dish", text: "Earth Observation", color: "bg-accent/10 text-accent" },
        { icon: "fa-brain", text: "AI/ML Integration", color: "bg-emerald-custom/10 text-emerald-custom" },
        { icon: "fa-helicopter", text: "Drone Surveying", color: "bg-purple-500/10 text-purple-400" },
    ];

    const containerVariants = {
        hidden: { opacity: 0 },
        visible: {
            opacity: 1,
            transition: {
                staggerChildren: 0.1,
                delayChildren: 0.2
            }
        }
    };

    const itemVariants = {
        hidden: { opacity: 0, y: 20 },
        visible: {
            opacity: 1,
            y: 0,
            transition: { duration: 0.5, ease: easing.smooth }
        }
    };

    const badgeVariants = {
        hidden: { opacity: 0, scale: 0.8 },
        visible: (i: number) => ({
            opacity: 1,
            scale: 1,
            transition: {
                duration: 0.4,
                ease: easing.smooth,
                delay: 0.4 + i * 0.08
            }
        })
    };

    return (
        <section id="about" className="py-24 relative overflow-hidden">
            {/* Subtle section divider at top */}
            <div className="absolute top-0 left-0 right-0 h-24 section-fade-top pointer-events-none" />

            <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
                <SectionHeader
                    title="About Me"
                    icon="fa-user-astronaut"
                    iconColor="text-accent"
                />

                <div className="max-w-4xl mx-auto">
                    <motion.div
                        variants={containerVariants}
                        initial="hidden"
                        whileInView="visible"
                        viewport={viewportOnce}
                        className="space-y-8"
                    >
                        <motion.div
                            variants={itemVariants}
                            className="relative p-8 rounded-3xl bg-muted/30 border border-border/50 backdrop-blur-sm glow-hover"
                        >
                            <div className="space-y-6 text-lg leading-relaxed text-foreground/90">
                                <motion.p variants={itemVariants} className="text-justify">
                                    <span className="text-primary font-bold text-2xl mr-1">I</span>’m a geospatial engineer and Erasmus Mundus scholar based in Salzburg, Austria. I’m in the first year of the Copernicus Master in Digital Earth (CDE) at the University of Salzburg, specializing in GeoData Science. I began the programme in September 2026, with second-year mobility at the University of Southern Brittany (Université Bretagne Sud/UBS) in France.
                                </motion.p>
                                <motion.p variants={itemVariants} className="text-justify">
                                    My professional experience includes geospatial software and backend development, Earth Observation workflows, and UAV–satellite data integration. I’m developing research interests in AI for Earth Observation, satellite remote sensing, and geospatial approaches to environmental and disaster-risk challenges.
                                </motion.p>
                                <motion.p variants={itemVariants} className="text-justify italic text-muted-foreground">
                                    Outside of work, I enjoy hiking, meeting new people, sharing ideas, and collaborating across cultures.
                                </motion.p>
                            </div>
                        </motion.div>

                        {/* Mission stats with count-up tickers */}
                        <motion.div
                            variants={itemVariants}
                            className="grid grid-cols-2 md:grid-cols-4 gap-4"
                        >
                            {missionStats.map((stat) => (
                                <div
                                    key={stat.label}
                                    className="rounded-2xl border border-border/50 bg-muted/20 px-4 py-5 text-center"
                                >
                                    <div className="text-2xl md:text-3xl font-bold text-primary font-mono">
                                        <NumberTicker value={stat.value} suffix={stat.suffix} />
                                    </div>
                                    <div className="mt-1 text-[11px] uppercase tracking-wider text-muted-foreground">
                                        {stat.label}
                                    </div>
                                </div>
                            ))}
                        </motion.div>

                        <motion.div
                            className="flex flex-wrap gap-4 justify-center pt-4"
                            variants={containerVariants}
                        >
                            {highlights.map((item, index) => (
                                <motion.div
                                    key={item.text}
                                    custom={index}
                                    variants={badgeVariants}
                                    whileHover={{ scale: 1.05, y: -3 }}
                                    transition={{ duration: 0.2, ease: easing.smooth }}
                                    className={`${item.color} px-6 py-3 rounded-2xl font-semibold flex items-center gap-3 border border-current/10 cursor-default shadow-sm`}
                                >
                                    <i className={`fas ${item.icon}`}></i>
                                    <span>{item.text}</span>
                                </motion.div>
                            ))}
                        </motion.div>
                    </motion.div>
                </div>
            </div>

            {/* Decorative background grid */}
            <motion.div
                className="absolute top-0 right-0 w-1/3 h-full geospatial-grid opacity-15 pointer-events-none"
                initial={{ opacity: 0 }}
                whileInView={{ opacity: 0.15 }}
                viewport={viewportOnce}
                transition={{ duration: 1, ease: easing.smooth }}
            />
        </section>
    );
};
