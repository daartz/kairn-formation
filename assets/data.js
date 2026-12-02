/* Kairn — données de démonstration */
window.KAIRN = (function () {

  const QUALIOPI = [
    { c: 1, title: "Information du public", long: "Conditions d'information du public sur les prestations proposées, les délais pour y accéder et les résultats obtenus", ind: [
      [1, "Information accessible sur les prestations, délais d'accès et résultats", "Catalogue en ligne, fiches programme, délais d'accès affichés"],
      [2, "Diffusion d'indicateurs de résultats adaptés", "Taux de satisfaction, taux de réussite publiés"],
      [3, "Taux d'obtention des certifications préparées", "Résultats aux examens, taux d'insertion (actions certifiantes)"] ] },
    { c: 2, title: "Objectifs & adaptation", long: "Identification précise des objectifs des prestations et de leur adaptation aux publics bénéficiaires", ind: [
      [4, "Analyse du besoin du bénéficiaire", "Questionnaire de recueil des besoins, compte rendu d'entretien"],
      [5, "Objectifs opérationnels et évaluables", "Fiches programme avec objectifs mesurables"],
      [6, "Contenus et modalités adaptés aux objectifs", "Déroulés pédagogiques, scénarios"],
      [7, "Adéquation du contenu aux exigences de la certification", "Tableau de correspondance référentiel / programme"],
      [8, "Positionnement et évaluation des acquis à l'entrée", "Tests de positionnement, quiz d'entrée"] ] },
    { c: 3, title: "Accueil, suivi & évaluation", long: "Adaptation aux publics bénéficiaires des prestations et des modalités d'accueil, d'accompagnement, de suivi et d'évaluation", ind: [
      [9, "Information des publics sur les conditions de déroulement", "Convocations, livret d'accueil, règlement intérieur"],
      [10, "Adaptation de la prestation, accompagnement et suivi", "Suivi individualisé, entretiens intermédiaires"],
      [11, "Évaluation de l'atteinte des objectifs", "Évaluations de fin de formation, attestations"],
      [12, "Engagement des bénéficiaires et prévention des ruptures", "Relances, suivi des absences, émargements"],
      [13, "Coordination des acteurs (alternance)", "Livret d'apprentissage, échanges tuteur"],
      [14, "Exercice de la citoyenneté (CFA)", "Actions de sensibilisation citoyenneté"],
      [15, "Droits et devoirs de l'apprenti (CFA)", "Information sur droits et devoirs, règles santé sécurité"],
      [16, "Conditions de présentation aux certifications", "Information sur les modalités d'examen"] ] },
    { c: 4, title: "Moyens pédagogiques", long: "Adéquation des moyens pédagogiques, techniques et d'encadrement aux prestations mises en œuvre", ind: [
      [17, "Moyens humains et techniques adaptés", "Inventaire des salles, matériel, plateforme e-learning"],
      [18, "Coordination des intervenants internes et externes", "Réunions pédagogiques, contrats de sous-traitance"],
      [19, "Ressources pédagogiques accessibles", "Supports remis, ressources en ligne"],
      [20, "Personnels dédiés (CFA)", "Référents handicap, mobilité, relations entreprises"] ] },
    { c: 5, title: "Compétences des personnels", long: "Qualification et développement des connaissances et compétences des personnels chargés de mettre en œuvre les prestations", ind: [
      [21, "Compétences des intervenants", "CV à jour, diplômes, attestations — alimenté par la CVthèque"],
      [22, "Développement des compétences des salariés", "Plan de développement des compétences, entretiens"] ] },
    { c: 6, title: "Environnement professionnel", long: "Inscription et investissement du prestataire dans son environnement professionnel", ind: [
      [23, "Veille légale et réglementaire", "Abonnements, notes de veille, diffusion interne"],
      [24, "Veille sur les emplois, métiers et compétences", "Études sectorielles, échanges avec branches"],
      [25, "Veille sur les innovations pédagogiques et technologiques", "Salons, webinaires, tests d'outils"],
      [26, "Mobilisation d'expertises handicap", "Référent handicap, partenariats AGEFIPH"],
      [27, "Conformité de la sous-traitance / portage salarial", "Contrats, contrôle des sous-traitants"],
      [28, "Réseau de partenaires socio-économiques (alternance)", "Conventions de partenariat"],
      [29, "Insertion professionnelle (CFA)", "Suivi post-formation, actions d'insertion"] ] },
    { c: 7, title: "Appréciations & réclamations", long: "Recueil et prise en compte des appréciations et des réclamations formulées par les parties prenantes", ind: [
      [30, "Recueil des appréciations des parties prenantes", "Questionnaires à chaud et à froid, financeurs, entreprises"],
      [31, "Traitement des difficultés et réclamations", "Registre des réclamations, procédure"],
      [32, "Mesures d'amélioration continue", "Plan d'amélioration, revues qualité"] ] }
  ];

  // statut: ok | todo | ko | na ; preuves
  const INDICATORS = {
    1: { s: "ok", ev: ["Catalogue_2026.pdf", "Page web /formations"] },
    2: { s: "ok", ev: ["Indicateurs_resultats_T3.pdf"] },
    3: { s: "na", ev: [], note: "Aucune action certifiante" },
    4: { s: "ok", ev: ["Recueil_besoins_modele.docx", "34 questionnaires remplis"], auto: true },
    5: { s: "ok", ev: ["Fiches programme (8)"], auto: true },
    6: { s: "ok", ev: ["Déroulés pédagogiques (8)"] },
    7: { s: "na", ev: [], note: "Aucune action certifiante" },
    8: { s: "todo", ev: ["Quiz Excel niveau 1"], note: "Positionnement manquant pour 2 programmes" },
    9: { s: "ok", ev: ["Livret_accueil.pdf", "Convocations envoyées (64)"], auto: true },
    10: { s: "ok", ev: ["Fiches de suivi individuel"] },
    11: { s: "ok", ev: ["Évaluations de fin (52)"], auto: true },
    12: { s: "todo", ev: ["Émargements"], note: "Procédure de relance absentéisme à formaliser" },
    13: { s: "na", ev: [] }, 14: { s: "na", ev: [] }, 15: { s: "na", ev: [] }, 16: { s: "na", ev: [] },
    17: { s: "ok", ev: ["Inventaire_salles.xlsx", "Contrat LMS"] },
    18: { s: "ok", ev: ["CR réunion pédagogique 09/2026"] },
    19: { s: "ok", ev: ["Bibliothèque de supports (41)"] },
    20: { s: "na", ev: [] },
    21: { s: "ok", ev: ["CV vérifiés"], auto: true },
    22: { s: "todo", ev: [], note: "Plan de développement des compétences 2027 à rédiger" },
    23: { s: "ok", ev: ["Abonnement Centre Inffo", "Note veille 10/2026"] },
    24: { s: "ok", ev: ["Étude OPCO Atlas 2026"] },
    25: { s: "ko", ev: [], note: "Aucune preuve de veille pédagogique depuis 12 mois" },
    26: { s: "ok", ev: ["Désignation référent handicap", "Convention Agefiph"] },
    27: { s: "ok", ev: ["Contrats sous-traitance formateurs"] },
    28: { s: "na", ev: [] }, 29: { s: "na", ev: [] },
    30: { s: "todo", ev: ["Questionnaires à chaud (52)"], note: "Évaluation à froid non déployée", auto: true },
    31: { s: "ok", ev: ["Registre_reclamations.xlsx"] },
    32: { s: "ok", ev: ["Plan d'amélioration 2026"] }
  };

  const COLORS = ["#7b4bd1", "#ff6a3d", "#22a77a", "#3a7bd5", "#f4b42a", "#10261f", "#d6453d", "#2b8a9e"];

  const TRAINERS = [
    { id: "t1", name: "Claire Lemoine", title: "Formatrice bureautique & data", city: "Lyon", remote: true, years: 12, rate: 550, rating: 4.9, reviews: 64, verified: true, nda: "84 69 15432 69",
      domains: ["Bureautique", "Data"], skills: ["Excel avancé", "Power BI", "VBA", "Power Query", "Access"],
      bio: "J'accompagne depuis 12 ans les équipes finance et RH à automatiser leurs reportings. Pédagogie par cas réels, apportés par les stagiaires.",
      exp: [["2019 — auj.", "Formatrice indépendante", "Data & bureautique pour 40+ organismes"], ["2014 — 2019", "Contrôleuse de gestion", "Groupe SEB — reporting groupe"], ["2012 — 2014", "Analyste financière", "Cabinet Mazars"]],
      edu: [["2012", "Master Contrôle de gestion", "IAE Lyon"], ["2020", "Titre Formateur Professionnel d'Adultes", "AFPA"]],
      certs: ["Microsoft Certified: Power BI Data Analyst", "MOS Expert Excel"], langs: ["Français", "Anglais C1"], avail: [1, 1, 0, 1, 1, 0, 0, 1, 1, 1] },
    { id: "t2", name: "Karim Benali", title: "Formateur management & leadership", city: "Paris", remote: true, years: 18, rate: 850, rating: 4.8, reviews: 112, verified: true, nda: "11 75 56781 75",
      domains: ["Management", "Soft skills"], skills: ["Management d'équipe", "Feedback", "Conduite du changement", "Intelligence collective"],
      bio: "Ancien DRH, coach certifié. J'anime des parcours managers qui changent vraiment les pratiques du lundi matin.",
      exp: [["2016 — auj.", "Consultant-formateur", "Parcours managers, CODIR"], ["2008 — 2016", "DRH", "Groupe Fnac Darty"], ["2004 — 2008", "Responsable formation", "Société Générale"]],
      edu: [["2004", "Master RH", "Paris Dauphine"], ["2017", "Coach professionnel RNCP", "Linkup Coaching"]],
      certs: ["MBTI Step I & II", "Process Com"], langs: ["Français", "Anglais B2", "Arabe"], avail: [0, 1, 1, 0, 0, 1, 1, 0, 1, 0] },
    { id: "t3", name: "Sophie Marchand", title: "Formatrice sécurité & prévention", city: "Nantes", remote: false, years: 9, rate: 480, rating: 4.7, reviews: 38, verified: true, nda: "52 44 09876 44",
      domains: ["Sécurité", "QHSE"], skills: ["SST", "Gestes & postures", "Document unique", "Habilitation électrique"],
      bio: "Infirmière de formation, je rends la prévention concrète et mémorable grâce aux mises en situation.",
      exp: [["2017 — auj.", "Formatrice SST", "Industrie & BTP"], ["2011 — 2017", "Infirmière santé au travail", "Airbus Saint-Nazaire"]],
      edu: [["2011", "Diplôme d'État Infirmier", "IFSI Nantes"], ["2017", "Formateur SST certifié", "INRS"]],
      certs: ["Formatrice SST (INRS)", "PRAP IBC"], langs: ["Français"], avail: [1, 1, 1, 1, 0, 0, 1, 1, 0, 1] },
    { id: "t4", name: "Thomas Nguyen", title: "Formateur développement web & IA", city: "Bordeaux", remote: true, years: 7, rate: 650, rating: 4.9, reviews: 29, verified: false, nda: "",
      domains: ["Numérique", "Data"], skills: ["Python", "JavaScript", "IA générative", "Prompt engineering", "SQL"],
      bio: "Développeur full-stack, j'aide les équipes métiers à intégrer l'IA générative dans leurs outils au quotidien.",
      exp: [["2021 — auj.", "Formateur & développeur freelance", "IA générative, Python"], ["2017 — 2021", "Développeur full-stack", "Cdiscount"]],
      edu: [["2017", "Diplôme d'ingénieur", "ENSEIRB-MATMECA"]],
      certs: ["AWS Cloud Practitioner"], langs: ["Français", "Anglais C1", "Vietnamien"], avail: [1, 0, 1, 1, 1, 1, 0, 0, 1, 1] },
    { id: "t5", name: "Isabelle Roux", title: "Formatrice comptabilité & paie", city: "Marseille", remote: true, years: 15, rate: 520, rating: 4.6, reviews: 51, verified: true, nda: "93 13 44521 13",
      domains: ["Gestion", "RH"], skills: ["Paie", "Comptabilité générale", "Sage", "DSN", "Clôture"],
      bio: "Expert-comptable mémorialiste, je forme gestionnaires de paie et comptables aux évolutions réglementaires.",
      exp: [["2014 — auj.", "Formatrice paie & compta", "OF et cabinets"], ["2009 — 2014", "Chef de mission", "KPMG Marseille"]],
      edu: [["2009", "DSCG", "Université Aix-Marseille"]],
      certs: ["Sage Paie certifiée"], langs: ["Français", "Espagnol B2"], avail: [0, 0, 1, 1, 1, 0, 1, 1, 1, 0] },
    { id: "t6", name: "Julien Fabre", title: "Formateur langues — anglais pro", city: "Toulouse", remote: true, years: 11, rate: 420, rating: 4.8, reviews: 87, verified: true, nda: "76 31 22109 31",
      domains: ["Langues"], skills: ["Anglais business", "TOEIC", "Linguaskill", "Prise de parole"],
      bio: "Bilingue, 6 ans à Londres. Méthode orale, immersive, centrée sur les situations professionnelles réelles.",
      exp: [["2015 — auj.", "Formateur anglais", "Entreprises & CPF"], ["2009 — 2015", "Account manager", "Deloitte UK"]],
      edu: [["2009", "Master LEA", "Toulouse Jean-Jaurès"], ["2015", "CELTA", "Cambridge"]],
      certs: ["CELTA", "Examinateur TOEIC"], langs: ["Français", "Anglais C2"], avail: [1, 1, 1, 0, 1, 1, 1, 0, 0, 1] },
    { id: "t7", name: "Nadia Haddad", title: "Formatrice relation client & vente", city: "Lille", remote: false, years: 10, rate: 500, rating: 4.7, reviews: 44, verified: false, nda: "32 59 11873 59",
      domains: ["Commercial", "Soft skills"], skills: ["Négociation", "Relation client", "Gestion des conflits", "Prospection"],
      bio: "Ancienne directrice commerciale retail, j'entraîne les équipes avec des jeux de rôle filmés et débriefés.",
      exp: [["2016 — auj.", "Formatrice vente", "Retail & B2B"], ["2010 — 2016", "Directrice régionale", "Decathlon"]],
      edu: [["2010", "Master Marketing", "SKEMA"]],
      certs: ["Praticienne PNL"], langs: ["Français", "Anglais B1"], avail: [0, 1, 0, 1, 1, 1, 0, 1, 1, 1] },
    { id: "t8", name: "Marc Delaunay", title: "Formateur pédagogie & Qualiopi", city: "Rennes", remote: true, years: 20, rate: 700, rating: 5.0, reviews: 22, verified: true, nda: "53 35 67812 35",
      domains: ["Pédagogie", "Qualité"], skills: ["Ingénierie pédagogique", "Qualiopi", "Digital learning", "FPA"],
      bio: "Auditeur Qualiopi pendant 3 ans, je forme désormais les équipes d'OF à concevoir des formations… et à le prouver.",
      exp: [["2022 — auj.", "Consultant qualité formation", "Accompagnement OF"], ["2019 — 2022", "Auditeur Qualiopi", "Organisme certificateur"], ["2006 — 2019", "Responsable pédagogique", "CCI Bretagne"]],
      edu: [["2006", "Master Ingénierie de formation", "Rennes 2"]],
      certs: ["Auditeur ICPF", "ISO 9001 Lead Auditor"], langs: ["Français", "Anglais B2"], avail: [1, 0, 0, 1, 0, 1, 1, 1, 0, 0] }
  ];

  const MISSIONS = [
    { id: "m1", title: "Excel avancé & tableaux croisés", org: "Formavenir Lyon", city: "Lyon", mode: "Présentiel", days: 2, rate: 520, start: "2027-01-14", domain: "Bureautique", skills: ["Excel avancé", "Power Query"], applicants: 7, urgent: false, posted: 2, desc: "Groupe de 8 assistants de gestion, niveau intermédiaire. Supports fournis, adaptation au contexte client souhaitée." },
    { id: "m2", title: "Parcours nouveaux managers (3 modules)", org: "Atelier Formation", city: "Paris", mode: "Hybride", days: 6, rate: 800, start: "2027-02-02", domain: "Management", skills: ["Management d'équipe", "Feedback"], applicants: 12, urgent: true, posted: 1, mine: true, desc: "Client grand compte, 3 groupes de 10 managers de proximité. Expérience managériale terrain exigée." },
    { id: "m3", title: "SST — formation initiale", org: "Prévention Ouest", city: "Nantes", mode: "Présentiel", days: 2, rate: 450, start: "2026-12-16", domain: "Sécurité", skills: ["SST"], applicants: 3, urgent: true, posted: 0, desc: "Formateur SST certifié INRS à jour. Matériel fourni (mannequins, DAE)." },
    { id: "m4", title: "IA générative pour les équipes marketing", org: "Atelier Formation", city: "Distanciel", mode: "Distanciel", days: 1, rate: 700, start: "2027-01-22", domain: "Numérique", skills: ["IA générative", "Prompt engineering"], applicants: 9, urgent: false, posted: 4, mine: true, desc: "Atelier pratique sur cas réels, 12 participants. Outils : ChatGPT, Claude, Midjourney." },
    { id: "m5", title: "Paie — actualités sociales 2027", org: "Compta Sud Formation", city: "Marseille", mode: "Hybride", days: 1, rate: 500, start: "2027-01-09", domain: "Gestion", skills: ["Paie", "DSN"], applicants: 4, urgent: false, posted: 5, desc: "Journée d'actualité pour gestionnaires de paie confirmés." },
    { id: "m6", title: "Anglais professionnel — préparation TOEIC", org: "LinguaPro", city: "Toulouse", mode: "Distanciel", days: 10, rate: 400, start: "2027-01-05", domain: "Langues", skills: ["TOEIC", "Anglais business"], applicants: 6, urgent: false, posted: 6, desc: "Cours individuels financés CPF, 10 séances de 3 h." },
    { id: "m7", title: "Négociation commerciale B2B", org: "Atelier Formation", city: "Lille", mode: "Présentiel", days: 2, rate: 600, start: "2027-03-10", domain: "Commercial", skills: ["Négociation", "Prospection"], applicants: 2, urgent: false, posted: 3, mine: true, desc: "Force de vente de 10 commerciaux terrain, industrie." },
    { id: "m8", title: "Préparer son audit Qualiopi", org: "Réseau OF Bretagne", city: "Rennes", mode: "Hybride", days: 1, rate: 650, start: "2027-02-18", domain: "Qualité", skills: ["Qualiopi"], applicants: 5, urgent: false, posted: 8, desc: "Atelier pour dirigeants d'OF avant audit de surveillance." }
  ];

  const PROGRAMS = [
    { id: "p1", code: "BUR-EXC2", title: "Excel — Perfectionnement", domain: "Bureautique", hours: 14, price: 690, mode: "Présentiel / Distanciel", sat: 4.7, obj: ["Construire des tableaux croisés dynamiques", "Automatiser avec Power Query", "Fiabiliser les formules complexes"] },
    { id: "p2", code: "MAN-NM", title: "Devenir manager de proximité", domain: "Management", hours: 21, price: 1450, mode: "Présentiel", sat: 4.8, obj: ["Adopter une posture managériale", "Conduire un entretien de feedback", "Animer une réunion d'équipe"] },
    { id: "p3", code: "SEC-SST", title: "Sauveteur Secouriste du Travail", domain: "Sécurité", hours: 14, price: 290, mode: "Présentiel", sat: 4.9, obj: ["Protéger, examiner, alerter", "Secourir une victime", "Contribuer à la prévention"] },
    { id: "p4", code: "NUM-IAG", title: "IA générative au quotidien", domain: "Numérique", hours: 7, price: 590, mode: "Distanciel", sat: 4.6, obj: ["Rédiger des prompts efficaces", "Identifier les usages à valeur", "Maîtriser les risques (RGPD, biais)"] },
    { id: "p5", code: "GES-PAIE", title: "Les fondamentaux de la paie", domain: "Gestion", hours: 28, price: 1690, mode: "Hybride", sat: 4.5, obj: ["Établir un bulletin de paie", "Gérer les absences", "Comprendre la DSN"] },
    { id: "p6", code: "LAN-ENG", title: "Anglais professionnel — TOEIC", domain: "Langues", hours: 30, price: 1890, mode: "Distanciel", sat: 4.8, obj: ["Gagner 150 points au TOEIC", "Mener une réunion en anglais", "Rédiger des emails professionnels"] },
    { id: "p7", code: "COM-NEG", title: "Négociation commerciale", domain: "Commercial", hours: 14, price: 990, mode: "Présentiel", sat: 4.7, obj: ["Préparer une négociation", "Traiter les objections", "Conclure et sécuriser"] },
    { id: "p8", code: "BUR-PBI", title: "Power BI — Initiation", domain: "Data", hours: 14, price: 890, mode: "Distanciel", sat: 4.9, obj: ["Importer et modéliser des données", "Créer des visuels", "Publier un rapport"] }
  ];

  const SESSIONS = [
    { id: "s1", prog: "p1", trainer: "t1", start: "2026-12-07", end: "2026-12-08", place: "Lyon — Salle Rhône", status: "Confirmée", seats: 10, learners: ["l1", "l2", "l3", "l4", "l5", "l6", "l7", "l8"], funder: "OPCO Atlas" },
    { id: "s2", prog: "p2", trainer: "t2", start: "2026-12-09", end: "2026-12-11", place: "Paris — La Défense", status: "Confirmée", seats: 10, learners: ["l9", "l10", "l11", "l12", "l13", "l14", "l15"], funder: "Intra-entreprise" },
    { id: "s3", prog: "p3", trainer: "t3", start: "2026-12-14", end: "2026-12-15", place: "Nantes — Atelier", status: "À confirmer", seats: 10, learners: ["l16", "l17", "l18", "l19"], funder: "Plan de développement" },
    { id: "s4", prog: "p4", trainer: "t4", start: "2026-12-17", end: "2026-12-17", place: "Classe virtuelle", status: "Confirmée", seats: 12, learners: ["l20", "l21", "l22", "l23", "l24", "l25", "l26", "l27", "l28", "l29"], funder: "CPF" },
    { id: "s5", prog: "p8", trainer: "t1", start: "2027-01-11", end: "2027-01-12", place: "Classe virtuelle", status: "Ouverte", seats: 12, learners: ["l30", "l31", "l1"], funder: "OPCO Atlas" },
    { id: "s6", prog: "p5", trainer: "t5", start: "2027-01-18", end: "2027-01-21", place: "Marseille — Vieux-Port", status: "Ouverte", seats: 8, learners: ["l32", "l33"], funder: "France Travail" },
    { id: "s7", prog: "p6", trainer: "t6", start: "2026-11-03", end: "2026-11-28", place: "Classe virtuelle", status: "Terminée", seats: 6, learners: ["l34", "l35", "l36", "l37"], funder: "CPF" },
    { id: "s8", prog: "p7", trainer: "t7", start: "2026-11-19", end: "2026-11-20", place: "Lille — Euratechnologies", status: "Terminée", seats: 10, learners: ["l38", "l39", "l40", "l41", "l42", "l43"], funder: "OPCO EP" }
  ];

  const FIRST = ["Léa", "Hugo", "Chloé", "Lucas", "Manon", "Nathan", "Inès", "Louis", "Camille", "Adam", "Sarah", "Jules", "Emma", "Yanis", "Zoé", "Mathis", "Jade", "Rayan", "Lina", "Tom", "Alice", "Noah", "Eva", "Théo", "Rose", "Sacha", "Anna", "Enzo", "Mila", "Gabriel", "Nina", "Arthur", "Lou", "Paul", "Juliette", "Malo", "Margaux", "Ethan", "Clara", "Victor", "Agathe", "Samuel", "Elsa"];
  const LAST = ["Martin", "Bernard", "Dubois", "Thomas", "Robert", "Richard", "Petit", "Durand", "Leroy", "Moreau", "Simon", "Laurent", "Lefebvre", "Michel", "Garcia", "David", "Bertrand", "Roux", "Vincent", "Fournier", "Morel", "Girard", "André", "Mercier", "Dupont", "Lambert", "Bonnet", "François", "Martinez", "Legrand", "Garnier", "Faure", "Rousseau", "Blanc", "Guerin", "Muller", "Henry", "Roussel", "Nicolas", "Perrin", "Morin", "Mathieu", "Clement"];
  const COMPANIES = ["Groupe Seb", "Decathlon", "Mairie de Lyon", "Orange", "Biocoop", "Leroy Merlin", "Indépendant", "CHU Nantes", "Airbus", "Sodexo"];
  const LEARNERS = FIRST.map((f, i) => {
    const n = i + 1;
    return { id: "l" + n, name: f + " " + LAST[i], company: COMPANIES[i % COMPANIES.length], email: (f + "." + LAST[i]).toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "") + "@exemple.fr",
      need: n % 7 !== 0, pos: n % 5 !== 0 ? 40 + ((n * 13) % 50) : null, sat: n > 33 ? 3.8 + ((n * 7) % 12) / 10 : null, att: {} };
  });

  const PLANS = {
    of: [
      { id: "solo", name: "Solo", for: "Formateur avec son propre NDA", m: 29, users: 1,
        feats: ["1 utilisateur", "50 stagiaires / an", "Sessions & émargement illimités", "Checklist Qualiopi 32 indicateurs", "1 annonce active", "Coffre de preuves 2 Go"],
        off: ["Score de conformité", "Simulateur d'audit"] },
      { id: "essentiel", name: "Essentiel", for: "Petit organisme, 2 à 5 personnes", m: 79, users: 3, featured: true,
        feats: ["3 utilisateurs", "300 stagiaires / an", "Contrôle Qualiopi + score en direct", "Preuves auto-classées", "3 annonces actives", "CVthèque : 15 contacts / mois", "Évaluations à chaud & à froid"],
        off: ["Simulateur d'audit"] },
      { id: "pro", name: "Pro", for: "Organisme structuré, multi-domaines", m: 179, users: 10,
        feats: ["10 utilisateurs", "Stagiaires illimités", "Simulateur d'audit + rapport auditeur", "Annonces & CVthèque illimitées", "Signature électronique incluse", "Bilan pédagogique (BPF) automatique", "API & exports comptables"] },
      { id: "reseau", name: "Réseau", for: "Groupes, CFA, multi-sites", m: null, users: "∞",
        feats: ["Établissements illimités", "Consolidation Qualiopi multi-sites", "SSO & rôles avancés", "Accompagnement certification dédié", "Hébergement dédié en France"] }
    ],
    fm: [
      { id: "libre", name: "Libre", for: "Pour démarrer", m: 0,
        feats: ["Profil & CV structuré", "5 candidatures / mois", "Visible dans la CVthèque"],
        off: ["Alertes missions instantanées", "Mise en avant"] },
      { id: "fpro", name: "Formateur Pro", for: "Indépendant actif", m: 12, featured: true,
        feats: ["Candidatures illimitées", "Alertes missions instantanées", "Badge « CV vérifié » inclus", "CV PDF mis en page", "Statistiques de vues du profil", "Profil en tête des résultats 1 semaine / mois"] },
      { id: "solo2", name: "Formateur + OF", for: "Vous facturez en direct ?", m: 29, link: "solo",
        feats: ["Tout Formateur Pro", "Gestion de vos propres sessions", "Checklist Qualiopi", "Conventions & attestations"] }
    ],
    addons: [
      { name: "Audit blanc Qualiopi", desc: "Une demi-journée avec un ex-auditeur, à distance", price: "390 €", unit: "l'audit" },
      { name: "Annonce sponsorisée", desc: "En tête de la bourse aux missions + alerte ciblée", price: "29 €", unit: "14 jours" },
      { name: "Pack signatures", desc: "100 signatures électroniques supplémentaires", price: "19 €", unit: "le pack" },
      { name: "Utilisateur supplémentaire", desc: "Sur Essentiel et Pro", price: "9 €", unit: "/ mois" }
    ]
  };

  return { QUALIOPI, INDICATORS, TRAINERS, MISSIONS, PROGRAMS, SESSIONS, LEARNERS, PLANS, COLORS };
})();
