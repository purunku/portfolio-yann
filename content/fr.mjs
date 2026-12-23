export const person = {
 name: 'Yann Tchobdrenovitch',
 linkedin: 'https://fr.linkedin.com/in/yann-tchobdrenovitch-39303a43',
 intro: 'Je pilote la performance à France Travail Mayotte, j’enseigne l’informatique et je développe des outils pour éclairer la décision.'
};
export const milestones = [
 ['2026','Résilience 976, prix thématique « Entreprises »','GT SAS · Mayotte','Cofondateur de GT SAS aux côtés de Mathieu Muller, j’ai participé à la création de Résilience 976 pour les foyers de Mayotte. Notre équipe a reçu le prix à Paris, au ministère de l’Intérieur, lors des Trophées de la Journée nationale de la résilience.'],
 ['2023','Statistiques, études et évaluations','France Travail · Mayotte','La création du service Statistiques, Études, Évaluations et Prospections élargit mon travail de pilotage à la lecture du marché du travail et à l’évaluation des actions.'],
 ['2021','Supervision des services téléphoniques','France Travail · Mayotte','À partir de février, je supervise les activités du 3949 et du 3995. Suivre le service rendu aux candidats et aux employeurs demande de rapprocher les indicateurs et les observations des équipes.'],
 ['2020','Du terrain régional au territoire mahorais','Service public de l’emploi','Je rejoins Mayotte à la fin de l’année après un parcours en Provence-Alpes-Côte d’Azur. Le suivi régional prend tout son sens lorsqu’il permet à une agence d’identifier une action concrète.'],
 ['2016','Management de projet en systèmes d’information','Institut G4 · Marseille','Mon parcours à l’Institut G4 associe informatique et conduite de projet. En alternance chez STMicroelectronics à Rousset, je travaille sur les systèmes d’information et la communication technique.']
];
export const projects = [
 {
  slug: 'resilience-976',
  name: 'Résilience 976',
  category: 'Impact territorial',
  tech: 'Web',
  year: '2026',
  status: 'Déployé',
  image: 'resilience',
  blurb: 'À Mayotte, chaque foyer peut évaluer sa préparation aux risques naturels et créer son plan d’urgence gratuitement, sans compte.',
  role: 'Avec Mathieu Muller, je fais partie des cofondateurs de GT SAS. Pour Résilience 976, j’ai conçu avec l’équipe le parcours qui transforme les réponses de chaque foyer en un plan d’action personnalisé.',
  award: 'Prix thématique « Entreprises »',
  sections: [
   ['Se préparer en famille à Mayotte', 'Que reste-t-il à prévoir si un cyclone approche ? Le diagnostic aide chaque foyer à faire le point sur ses réserves, son matériel et les gestes à connaître. Il couvre aussi les inondations, les séismes et les mouvements de terrain.'],
   ['Un plan à garder sous la main', 'Les réponses permettent de dresser une liste des actions prioritaires et de composer un kit d’urgence adapté au foyer. Chacun peut télécharger son plan en PDF et tester ses réflexes avec des quiz et des mises en situation.']
  ],
  link: ['Découvrir Résilience 976', 'https://resilience-976.fr/']
 },
 {slug:'gestion-patrimoine',name:'Gestion Patrimoine',category:'Développement',tech:'Next.js',year:'2026',status:'En développement',image:'patrimoine',blurb:'Relier trésorerie, comptabilité, fiscalité et patrimoine dans une application locale.',role:'Conception et développement d’une application personnelle.',sections:[
 ['Une opération, plusieurs lectures','Un remboursement de capital diminue la trésorerie et la dette. Pour expliquer correctement son effet, l’application distingue quatre lectures d’une même opération.'],
 ['Une architecture locale','L’interface repose sur Next.js et le stockage sur PostgreSQL avec Prisma. Le fonctionnement local permet de travailler sur des données personnelles dans un environnement dédié.'],
 ['La réconciliation comme fil conducteur','Le travail en cours consiste à rapprocher les mouvements et à vérifier la cohérence des restitutions. Une future diffusion d’indicateurs passera par un export agrégé, contrôlé et approuvé.']]}
];
export const domains=[
 ['Pilotage & données','Relier les études aux décisions de terrain.','france-travail','chart'],
 ['Informatique & IA','Concevoir des outils et éprouver leurs usages.','projets','code'],
 ['Enseignement NSI','Faire comprendre les mécanismes par la pratique.','enseignement-nsi','book'],
 ['Entrepreneuriat','Développer des projets ancrés dans un besoin.','projets/resilience-976','layers'],
 ['Immobilier','Analyser l’exploitation et les flux locatifs.','immobilier','house'],
 ['Placements financiers','Lire une performance au-delà de la valorisation.','finances','pie']
];
export const pages={
 'a-propos':['À propos','Des systèmes d’information au service public de l’emploi, mon fil conducteur est la façon dont une équipe transforme une information en décision.'],
 parcours:['Parcours & CV','De la documentation technique au pilotage de la performance à Mayotte, les étapes qui ont façonné ma pratique.'],
 'france-travail':['France Travail à Mayotte','Mon travail relie pilotage, études et qualité de service au plus près des équipes qui accompagnent les candidats et les entreprises.'],
 'enseignement-nsi':['Enseignement NSI','Un espace pour explorer le numérique et les sciences informatiques, retrouver des ressources par niveau et passer de la notion à la pratique.'],
 projets:['Projets & réalisations','Des projets de terrain et des applications que je conçois pour répondre à des questions concrètes.'],
 immobilier:['Investissement immobilier','Suivre un bien dans le temps demande de distinguer son exploitation, son financement et sa valeur.'],
 finances:['Investissements financiers','Lire une performance suppose de connaître les flux, la période observée et les conventions de calcul.'],
 publications:['Articles & publications','Une sélection de textes et de contributions consultables à la source.'],
 contact:['Prendre contact','Pour échanger sur une étude, un projet numérique ou une question d’enseignement.'],
 confidentialite:['À propos de ce site','Édition, confidentialité et informations sur les contenus du portfolio.']
};
