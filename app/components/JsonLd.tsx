import React from "react";

export default function JsonLd() {
  const schema = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebSite",
        "@id": "https://sandaruwanbandara.dev/#website",
        url: "https://sandaruwanbandara.dev",
        name: "Sandaruwan Bandara — Software Engineer & Systems Architect",
        description:
          "Software Engineer & Systems Architect building high-throughput backend systems, enterprise ERPs, IoT platforms, and full-stack applications.",
        publisher: {
          "@id": "https://sandaruwanbandara.dev/#person",
        },
      },
      {
        "@type": "ProfilePage",
        "@id": "https://sandaruwanbandara.dev/#profilepage",
        url: "https://sandaruwanbandara.dev",
        name: "Sandaruwan Bandara",
        mainEntity: {
          "@id": "https://sandaruwanbandara.dev/#person",
        },
      },
      {
        "@type": "Person",
        "@id": "https://sandaruwanbandara.dev/#person",
        name: "Sandaruwan Bandara",
        jobTitle: "Software Engineer & Systems Architect",
        url: "https://sandaruwanbandara.dev",
        image: "https://sandaruwanbandara.dev/images/profile.jpg",
        email: "mailto:sandarusbandara110@gmail.com",
        sameAs: [
          "https://github.com/SandaruwanB",
          "https://linkedin.com/in/sandaruwan-bandara",
        ],
        knowsAbout: [
          "Distributed Systems",
          "Enterprise Architecture",
          "Backend Engineering",
          "Enterprise ERP",
          "IoT & Telemetry",
          "Business Process Automation",
          "Full-Stack Engineering",
          "Cloud Performance",
        ],
      },
    ],
  };

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
    />
  );
}
