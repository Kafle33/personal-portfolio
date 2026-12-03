import { motion } from "framer-motion";
import { Card } from "../ui/card";
import { SectionHeader } from "../layout/SectionHeader";
import { easing, viewportOnce } from "../../lib/animations";

const education = [
    {
        id: "cde",
        degree: "Copernicus Master in Digital Earth (CDE)",
        institution: "University of Salzburg, Austria",
        period: "September 2026 – Present",
        status: "Ongoing · First year",
        details: [
            "Erasmus Mundus scholar",
            "Specializing in GeoData Science",
            "Second-year mobility: University of Southern Brittany (Université Bretagne Sud/UBS), France",
        ],
        coursework: [],
    },
    {
        id: "geomatics",
        degree: "Bachelor of Engineering in Geomatics Engineering",
        institution: "Institute of Engineering, Western Regional Campus (Paschimanchal Campus), Tribhuvan University, Nepal",
        period: "October 2018 – April 2023",
        status: "Completed · First division",
        details: [],
        coursework: [
            "Remote Sensing",
            "Photogrammetry",
            "Geospatial Programming (Python, MATLAB and C++)",
            "Satellite Positioning",
        ],
    },
];

export const Education = () => (
    <section id="education" className="py-24 relative">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
            <SectionHeader
                title="Education"
                icon="fa-graduation-cap"
                iconColor="text-primary"
                subtitle="Academic training in digital Earth, GeoData Science, and geomatics engineering."
            />

            <div className="grid md:grid-cols-2 gap-6">
                {education.map((item, index) => (
                    <motion.article
                        key={item.id}
                        initial={{ opacity: 0, y: 20 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={viewportOnce}
                        transition={{ duration: 0.5, delay: index * 0.1, ease: easing.smooth }}
                    >
                        <Card className="h-full p-6 sm:p-8 bg-card border-border/50 hover:border-primary/40 transition-colors">
                            <div className="flex flex-wrap items-start justify-between gap-3 mb-5">
                                <span className="rounded-full border border-primary/20 bg-primary/10 px-3 py-1 text-xs font-semibold text-primary">
                                    {item.status}
                                </span>
                                <span className="text-xs font-mono text-muted-foreground">{item.period}</span>
                            </div>
                            <h3 className="text-xl font-bold text-foreground">{item.degree}</h3>
                            <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{item.institution}</p>
                            {item.details.length > 0 && (
                                <ul className="mt-5 space-y-3">
                                    {item.details.map((detail) => (
                                        <li key={detail} className="flex items-start gap-3 text-sm leading-relaxed text-foreground/80">
                                            <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-primary" aria-hidden="true" />
                                            <span>{detail}</span>
                                        </li>
                                    ))}
                                </ul>
                            )}
                            {item.coursework.length > 0 && (
                                <div className="mt-5 border-t border-border/50 pt-4">
                                    <h4 className="text-sm font-semibold text-foreground">Relevant Coursework</h4>
                                    <ul className="mt-3 grid sm:grid-cols-2 gap-x-4 gap-y-2">
                                        {item.coursework.map((course) => (
                                            <li key={course} className="flex items-start gap-2 text-sm leading-relaxed text-muted-foreground">
                                                <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-primary" aria-hidden="true" />
                                                <span>{course}</span>
                                            </li>
                                        ))}
                                    </ul>
                                </div>
                            )}
                        </Card>
                    </motion.article>
                ))}
            </div>
        </div>
    </section>
);
