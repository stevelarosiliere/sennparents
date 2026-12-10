/* /senn-high-school and /es/senn-high-school: Senn for families choosing a
   high school. Every fact links to where it came from. Numbers are from the
   CPS school profile as read in December 2026; refresh them each quarter
   and keep the "as of" line in step. */

export const SRC = {
  overview: "https://www.cps.edu/schools/profiles/school-overview/senn-hs",
  admissions: "https://www.cps.edu/schools/profiles/school-overview/admissions/609730",
  arts: "https://www.cps.edu/schools/profiles/connectedness-and-wellbeing/creative-schools-certification/senn-hs",
  activities: "https://www.cps.edu/schools/profiles/connectedness-and-wellbeing/clubs-and-activities/senn-hs",
  details: "https://www.cps.edu/schools/profiles/school-overview/details/senn-hs",
  postsecondary: "https://www.cps.edu/schools/profiles/postsecondary-success/senn-hs",
  gocpsIb: "https://www.apply.cps.edu/en/program/UHJvZ3JhbToxNzc3",
  loyola: "https://news.luc.edu/?p=1644",
  history: "http://www.edgewaterhistory.org/ehs/articles/v24-3-2",
};

type Section = { id: string; h: string; p: string[]; src: (keyof typeof SRC)[] };

export const ABOUT = {
  en: {
    eyebrow: "About Nicholas Senn High School",
    h1: "Senn High School: a public IB and arts high school in Edgewater, Chicago",
    answer:
      "Nicholas Senn High School is a Chicago Public Schools high school at 5900 N. Glenwood Ave in Edgewater, on Chicago's north side. CPS lists it as a wall-to-wall IB World School with a Fine and Performing Arts magnet in dance, theatre, visual arts and music. Families apply through GoCPS.",
    asOf: "Numbers are from the CPS school profile, December 2026.",
    stats: [
      ["IB for all", "Wall-to-wall IB World School"],
      ["4", "arts magnet programs"],
      ["84%", "four-year graduation rate"],
      ["81.1%", "college enrollment"],
    ],
    sections: [
      {
        id: "ib",
        h: "Is Senn an IB school?",
        p: [
          "Yes. CPS lists Senn as a wall-to-wall IB World School, which means every student is in an International Baccalaureate program. Senn offers the IB Middle Years Programme, the IB Career-related Programme and the IB Diploma Programme.",
          "Senn also has a selective IB Diploma Prep program. Students apply through GoCPS and take the HSAT. In the last admissions cycle, the IB program had 802 applicants for 176 offers.",
        ],
        src: ["overview", "gocpsIb", "admissions"],
      },
      {
        id: "arts",
        h: "What is the Senn Arts magnet?",
        p: [
          "Senn's Fine and Performing Arts magnet has four programs: Dance and Theatre (by audition), Visual Arts (by portfolio review) and Music (by lottery, with no audition). CPS gives Senn its Creative Schools rating of \"Excelling in the arts.\"",
          "Students perform all year. The school calendar on this site lists every dance show, theater show, music show and art show as it is posted.",
        ],
        src: ["admissions", "arts"],
      },
      {
        id: "college",
        h: "How do Senn students do after high school?",
        p: [
          "Per the CPS school profile, Senn's four-year graduation rate is 84%, college enrollment is 81.1% and college persistence is 81.6%.",
          "Senn and Loyola University Chicago have run a partnership since 2012. It includes a digital journalism program with Loyola's School of Communication and five full David Prasse Scholarships to Loyola each year. Loyola's Lake Shore Campus is about a mile away.",
        ],
        src: ["postsecondary", "loyola"],
      },
      {
        id: "life",
        h: "What else is there to do at Senn?",
        p: [
          "CPS lists AP courses, JROTC, Digital Journalism, Global International Studies, CTE programs and bilingual support. Sports include football, basketball, soccer, volleyball, softball, baseball, tennis, swimming, water polo, wrestling, bowling, track, cross country and cheer.",
          "Loyola describes Senn's students as representing over 60 languages and cultures.",
        ],
        src: ["activities", "loyola"],
      },
      {
        id: "place",
        h: "Where is Senn, and how do students get there?",
        p: [
          "Senn is at 5900 N. Glenwood Ave, Chicago IL 60660, in Edgewater. CPS lists the Red Line and the 22, 36, 50 and 84 buses. The building opened on February 3, 1913.",
        ],
        src: ["overview", "history"],
      },
      {
        id: "apply",
        h: "How do I apply to Senn?",
        p: [
          "Apply through GoCPS. The IB program, and each of the four arts programs, are separate choices in GoCPS. CPS says all Chicago students can attend the general education program at their neighborhood school. Check the CPS admissions page for this year's dates and requirements.",
        ],
        src: ["admissions", "gocpsIb"],
      },
    ] as Section[],
    parentsH: "The Senn parent community",
    parentsP:
      "Senn Parents is the community hub for Senn parents: every parent group, event and volunteer ask at Nicholas Senn High School, in one place. Families run the PAC, BAC, LSC, Friends of Senn, Arts Boosters and Athletic Boosters, and you can join any of them.",
    links: [
      ["/#groups", "See every parent group"],
      ["/#calendar", "School calendar and events"],
      ["/survey-results", "What 68 Senn families told us"],
      ["/#join", "Join a group"],
    ],
    faqH: "Questions families ask",
    faq: [
      ["Is Senn a good high school?", "Senn is a wall-to-wall IB World School with a Fine and Performing Arts magnet, rated \"Excelling in the arts\" by CPS. Per the CPS school profile, its four-year graduation rate is 84% and college enrollment is 81.1%. Visit, talk to current families, and compare the CPS profiles of the schools you're considering."],
      ["Does Senn have the IB Diploma?", "Yes. Senn offers the IB Diploma Programme, plus the IB Middle Years and IB Career-related Programmes. Every student is in an IB program."],
      ["Do I need to audition for Senn Arts?", "Dance and Theatre are by audition, Visual Arts is by portfolio review, and Music is by lottery with no audition. You apply for each through GoCPS."],
      ["What neighborhood is Senn in?", "Edgewater, on Chicago's north side, at 5900 N. Glenwood Ave. CPS lists the Red Line and the 22, 36, 50 and 84 buses."],
      ["How many students go to Senn?", "Per the CPS school profile, Senn enrolls 1,307 students."],
      ["How do parents get involved at Senn?", "Start at sennparents.com. One form puts you on the list for any parent group, from the PAC to the Arts and Athletic Boosters. You don't have to be a member to come to a meeting."],
    ],
    sourcesH: "Sources",
    sourceLabels: {
      overview: "CPS school profile: overview",
      admissions: "CPS school profile: admissions",
      arts: "CPS Creative Schools Certification",
      activities: "CPS school profile: clubs and activities",
      details: "CPS school profile: details",
      postsecondary: "CPS school profile: postsecondary success",
      gocpsIb: "GoCPS: Senn IB program",
      loyola: "Loyola University Chicago: Senn/Loyola partnership",
      history: "Edgewater Historical Society: Senn history",
    } as Record<keyof typeof SRC, string>,
    srcWord: "Source",
    cta: "Questions about Senn from a parent's side? Email sennparents@gmail.com.",
  },
  es: {
    eyebrow: "Acerca de la Escuela Secundaria Nicholas Senn",
    h1: "Escuela Secundaria Senn: una escuela pública de IB y artes en Edgewater, Chicago",
    answer:
      "La Escuela Secundaria Nicholas Senn es una escuela de las Escuelas Públicas de Chicago (CPS) en 5900 N. Glenwood Ave, en Edgewater, en el norte de Chicago. CPS la identifica como una escuela del Mundo IB para todos sus estudiantes, con un programa magnet de Bellas Artes y Artes Escénicas en danza, teatro, artes visuales y música. Las familias solicitan por GoCPS.",
    asOf: "Las cifras son del perfil escolar de CPS, diciembre de 2026.",
    stats: [
      ["IB para todos", "Escuela del Mundo IB para todos"],
      ["4", "programas magnet de artes"],
      ["84%", "graduación en cuatro años"],
      ["81.1%", "inscripción universitaria"],
    ],
    sections: [
      {
        id: "ib",
        h: "¿Senn es una escuela IB?",
        p: [
          "Sí. CPS identifica a Senn como una escuela del Mundo IB para todos sus estudiantes: cada estudiante está en un programa del Bachillerato Internacional. Senn ofrece el Programa de los Años Intermedios, el Programa de Orientación Profesional y el Programa del Diploma del IB.",
          "Senn también tiene un programa selectivo de preparación para el Diploma IB. Se solicita por GoCPS y requiere el examen HSAT. En el último ciclo de admisiones, el programa IB tuvo 802 solicitantes y 176 ofertas.",
        ],
        src: ["overview", "gocpsIb", "admissions"],
      },
      {
        id: "arts",
        h: "¿Qué es el programa magnet de artes de Senn?",
        p: [
          "El programa magnet de Bellas Artes y Artes Escénicas tiene cuatro programas: Danza y Teatro (con audición), Artes Visuales (con portafolio) y Música (por sorteo, sin audición). CPS le da a Senn la calificación de Escuelas Creativas \"Excelente en las artes\".",
          "Los estudiantes se presentan todo el año. El calendario escolar de este sitio muestra cada función de danza, teatro, música y arte en cuanto se publica.",
        ],
        src: ["admissions", "arts"],
      },
      {
        id: "college",
        h: "¿Cómo les va a los estudiantes de Senn después de graduarse?",
        p: [
          "Según el perfil escolar de CPS, la tasa de graduación en cuatro años de Senn es del 84%, la inscripción universitaria es del 81.1% y la persistencia universitaria es del 81.6%.",
          "Senn y la Universidad Loyola de Chicago tienen una alianza desde 2012. Incluye un programa de periodismo digital con la Escuela de Comunicación de Loyola y cinco becas completas David Prasse para Loyola cada año. El campus Lake Shore de Loyola está a una milla de distancia.",
        ],
        src: ["postsecondary", "loyola"],
      },
      {
        id: "life",
        h: "¿Qué más hay en Senn?",
        p: [
          "CPS menciona cursos AP, JROTC, periodismo digital, estudios internacionales, programas de educación técnica (CTE) y apoyo bilingüe. Los deportes incluyen fútbol americano, básquetbol, fútbol, voleibol, sóftbol, béisbol, tenis, natación, waterpolo, lucha, boliche, atletismo, campo traviesa y porristas.",
          "Loyola describe a los estudiantes de Senn como representantes de más de 60 idiomas y culturas.",
        ],
        src: ["activities", "loyola"],
      },
      {
        id: "place",
        h: "¿Dónde está Senn y cómo llegan los estudiantes?",
        p: [
          "Senn está en 5900 N. Glenwood Ave, Chicago IL 60660, en Edgewater. CPS menciona la Línea Roja y los autobuses 22, 36, 50 y 84. El edificio abrió el 3 de febrero de 1913.",
        ],
        src: ["overview", "history"],
      },
      {
        id: "apply",
        h: "¿Cómo solicito ingreso a Senn?",
        p: [
          "Solicite por GoCPS. El programa IB y cada uno de los cuatro programas de artes son opciones separadas en GoCPS. CPS indica que todos los estudiantes de Chicago pueden asistir al programa de educación general de su escuela de vecindario. Consulte la página de admisiones de CPS para las fechas y requisitos de este año.",
        ],
        src: ["admissions", "gocpsIb"],
      },
    ] as Section[],
    parentsH: "La comunidad de padres de Senn",
    parentsP:
      "Senn Parents es el centro comunitario para los padres de Senn: todos los grupos de padres, eventos y oportunidades de voluntariado de la Escuela Secundaria Nicholas Senn en un solo lugar. Las familias dirigen el CAP, BAC, LSC, Amigos de Senn y los grupos de apoyo de Artes y Deportes, y usted puede unirse a cualquiera.",
    links: [
      ["/#groups", "Ver todos los grupos de padres"],
      ["/#calendar", "Calendario escolar y eventos"],
      ["/survey-results", "Lo que nos dijeron 68 familias"],
      ["/#join", "Únase a un grupo"],
    ],
    faqH: "Preguntas de las familias",
    faq: [
      ["¿Senn es una buena escuela secundaria?", "Senn es una escuela del Mundo IB para todos sus estudiantes, con un programa magnet de Bellas Artes y Artes Escénicas calificado por CPS como \"Excelente en las artes\". Según el perfil escolar de CPS, su tasa de graduación en cuatro años es del 84% y la inscripción universitaria del 81.1%. Visítela, hable con familias actuales y compare los perfiles de CPS de las escuelas que está considerando."],
      ["¿Senn ofrece el Diploma IB?", "Sí. Senn ofrece el Programa del Diploma del IB, además de los Programas de los Años Intermedios y de Orientación Profesional. Cada estudiante está en un programa IB."],
      ["¿Necesito audición para Senn Arts?", "Danza y Teatro son con audición, Artes Visuales con portafolio y Música por sorteo sin audición. Se solicita cada uno por GoCPS."],
      ["¿En qué vecindario está Senn?", "En Edgewater, en el norte de Chicago, en 5900 N. Glenwood Ave. CPS menciona la Línea Roja y los autobuses 22, 36, 50 y 84."],
      ["¿Cuántos estudiantes tiene Senn?", "Según el perfil escolar de CPS, Senn tiene 1,307 estudiantes."],
      ["¿Cómo participan los padres en Senn?", "Empiece en sennparents.com. Un solo formulario lo pone en la lista de cualquier grupo de padres, desde el CAP hasta los grupos de apoyo de Artes y Deportes. No necesita ser miembro para asistir a una reunión."],
    ],
    sourcesH: "Fuentes",
    sourceLabels: {
      overview: "Perfil escolar de CPS: resumen",
      admissions: "Perfil escolar de CPS: admisiones",
      arts: "Certificación de Escuelas Creativas de CPS",
      activities: "Perfil escolar de CPS: clubes y actividades",
      details: "Perfil escolar de CPS: detalles",
      postsecondary: "Perfil escolar de CPS: éxito postsecundario",
      gocpsIb: "GoCPS: programa IB de Senn",
      loyola: "Universidad Loyola de Chicago: alianza Senn/Loyola",
      history: "Sociedad Histórica de Edgewater: historia de Senn",
    } as Record<keyof typeof SRC, string>,
    srcWord: "Fuente",
    cta: "¿Preguntas sobre Senn desde el punto de vista de un padre? Escriba a sennparents@gmail.com.",
  },
};

