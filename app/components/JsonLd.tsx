import React from "react";

export default function JsonLd() {
  const schema = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebSite",
        "@id": "https://sandaruwanbandara.dev/#website",
        url: "https://sandaruwanbandara.dev",
        name: "Sandaruwan Bandara (Sandaru) – Principal Software Engineer & Software Architect",
        description:
          "Portfolio of Sandaruwan Bandara (Sandaru), a Principal Software Engineer and Software Architect building offline-first mobile apps (fineX), modular enterprise ERP platforms, and Odoo developer tools.",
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
        givenName: "Sandaruwan",
        familyName: "Bandara",
        alternateName: [
          "Sandaru",
          "Sadaru",
          "Sandy",
          "Sanda",
          "Sada",
          "Banda",
          "Bandara",
          "Pushpaka Sandaruwan",
          "Sandaruwan",
        ],
        jobTitle: [
          "Principal Software Engineer",
          "Software Architect",
          "Full-Stack Software Engineer",
        ],
        url: "https://sandaruwanbandara.dev",
        image: "https://sandaruwanbandara.dev/images/profile.jpg",
        email: "mailto:sandarusbandara110@gmail.com",
        sameAs: [
          "https://github.com/SandaruwanB",
          "https://linkedin.com/in/sandaruwan-bandara",
        ],
        knowsAbout: [
          "Software Architecture",
          "Enterprise ERP Systems",
          "Flutter Mobile Development",
          "Next.js",
          "Java",
          "Angular",
          "Python",
          "Odoo ERP",
          "SQLCipher",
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
