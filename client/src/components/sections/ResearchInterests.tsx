import { motion } from "framer-motion";
import { Card } from "../ui/card";
import { SectionHeader } from "../layout/SectionHeader";
import { easing, viewportOnce } from "../../lib/animations";

const interests = [
    "AI for Earth Observation",
    "Satellite remote sensing",
    "UAV–satellite data integration",
    "Disaster-risk assessment and decision support",
    "Spatial data science and geospatial software engineering",
];

export const ResearchInterests = () => (
    <section id="research" className="py-24 relative">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
            <SectionHeader
                title="Research Interests"
                icon="fa-microscope"
                iconColor="text-accent"
                subtitle="Emerging questions grounded in professional experience and current study."
            />

            <motion.div
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={viewportOnce}
                transition={{ duration: 0.5, ease: easing.smooth }}
            >
                <Card className="p-6 sm:p-8 bg-card border-border/50">
                    <p className="text-base sm:text-lg leading-relaxed text-foreground/90">
                        My professional experience includes Earth Observation, UAV–satellite data integration, multiband image analysis, and geospatial software and backend development. Building on this experience, my developing research interests include:
                    </p>
                    <ul className="mt-6 grid sm:grid-cols-2 gap-3">
                        {interests.map((interest) => (
                            <li key={interest} className="flex items-start gap-3 rounded-xl border border-border/50 bg-muted/20 p-4 text-sm leading-relaxed text-foreground/85">
                                <i className="fas fa-location-arrow mt-1 text-primary" aria-hidden="true" />
                                <span>{interest}</span>
                            </li>
                        ))}
                    </ul>
                    <p className="mt-6 border-l-2 border-accent pl-4 text-sm sm:text-base leading-relaxed text-muted-foreground">
                        A longer-term direction I hope to explore is landslide and terrain-instability monitoring in Nepal using UAV data alongside satellite observations. This is a future interest, not a research project currently underway.
                    </p>
                </Card>
            </motion.div>
        </div>
    </section>
);
