"use client";

import Image from "next/image";
import Link from "next/link";
import { useLanguage } from "@/contexts/language-context";

export function ArticleContent() {
  const { language } = useLanguage();
  const isEn = language === "en";

  if (isEn) {
    return (
      <article className="article-content max-w-none mx-auto">
        <section id="LOS_PATRONES_DEL_COMPORTAMIENTO" className="mb-8">
          <h2 className="text-2xl font-bold mb-4">BEHAVIOR PATTERNS</h2>
          <p>
            Throughout our lives, we develop <strong>behavior patterns</strong> that determine how we respond to the different situations we face. Although we often adopt them unconsciously, these patterns <strong>frame the way we live</strong> and define the quality of our experiences.
          </p>
          <p>
            The philosopher <strong>Epictetus</strong> taught us in his <strong>Enchiridion</strong> that we must distinguish between what is under our control and what is not. This fundamental distinction is the foundation for developing <strong>healthy behavior patterns</strong> that allow us to live with greater serenity and effectiveness.
          </p>
          <blockquote>
            <p>
              Some things are in our control and others not. Things in our control are opinion, pursuit, desire, aversion, and, in a word, whatever are our own actions. Things not in our control are body, property, reputation, command, and, in one word, whatever are not our own actions.
            </p>
            <footer>Epictetus.</footer>
          </blockquote>
          <div className="flex justify-center my-6">
            <Image
              src="https://images.unsplash.com/photo-1455390582262-044cdead277a?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=1000&q=80"
              alt="Dichotomy of control - Writing and reflection"
              width={600}
              height={400}
              className="max-w-full h-auto rounded-lg"
            />
          </div>
        </section>

        <section id="ABUNDANCIA_Y_ESCASEZ" className="mb-8">
          <h2 className="text-2xl font-bold mb-4">ABUNDANCE AND SCARCITY</h2>
          <p>
            The mindset of <strong>abundance (plenty)</strong> versus <strong>scarcity</strong> or <strong>void</strong> is essential to understanding how we perceive the world and our possibilities. <strong>Abundance</strong> represents the belief that there are enough resources, opportunities, and possibilities for everyone, while <strong>scarcity</strong> or <strong>void</strong> reflects a perception of limitation, lack, and fear of losing what we have.
          </p>
          <p>
            When we operate from an <strong>abundance</strong> mindset, we recognize that the world is full of possibilities. We do not compete over limited crumbs; we collaborate and create value together. This perspective lets us <strong>share generously</strong>, celebrate others&apos; success, and spot opportunities where others only see obstacles.
          </p>
          <p>
            Conversely, a <strong>scarcity</strong> mindset leads us to believe there is only a limited supply of success, love, money, or recognition. This breeds <strong>fear, destructive competition, and greed</strong>. When we assume there is not enough to go around, we cling to what we have, grow envious of others&apos; achievements, and lose sight of the opportunities around us.
          </p>
          <p>
            <strong>Most people live from scarcity without realizing it.</strong> They constantly worry about what they lack, compare their lives to others, and feel they never have enough. <strong>How many times have you held back from sharing knowledge, resources, or opportunities out of fear that someone else might surpass you?</strong>
          </p>
          <p>
            <strong>Fitting in equals submitting.</strong> When we try to fit into groups, systems, or expectations that do not represent us, we surrender our authenticity. Social pressure to conform pulls us away from our values and true essence. <strong>Real abundance comes from staying true to yourself</strong>, not from reshaping yourself to please others.
          </p>
          <blockquote>
            <p>
              Abundance is not about having more, but being more. When you shift from scarcity to abundance, you discover there is always enough for everyone.
            </p>
            <footer>Stoic wisdom.</footer>
          </blockquote>
        </section>

        <section id="AHORRATE_DISGUSTOS_INUTILES" className="mb-8">
          <h2 className="text-2xl font-bold mb-4">SPARE YOURSELF USELESS UPSETS</h2>
          <p>
            <strong>Learn to tell apart what is in your hands</strong> from what is not, quickly and effectively. Do not waste energy cursing events outside your control. <strong>Your values and principles</strong>—honesty, trust, commitment, discipline, and proactivity—are among the actions that <strong>are under your control</strong>.
          </p>
          <p>
            Imagine getting stuck in traffic on your way to work. Honking and stressing out will not make traffic move any faster, yet it will leave you in a sour mood for the rest of the morning. If instead you <strong>focus</strong> on staying calm, listening to music or a podcast, or mentally organizing your day, you save yourself wasted energy and arrive in a far more productive state of mind.
          </p>
          <blockquote>
            <p>
              Life is a business that does not cover its costs. Suffering is the rule, not the exception. Yet we can choose how we respond to that suffering.
            </p>
            <footer>Arthur Schopenhauer.</footer>
          </blockquote>
          <div className="flex justify-center my-6">
            <Image
              src="https://images.unsplash.com/photo-1481627834876-b7833e8f5570?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=1000&q=80"
              alt="Learn to dance in the rain"
              width={600}
              height={600}
              className="max-w-full h-auto rounded-lg"
            />
          </div>
        </section>

        <section id="QUE_NO_DEPENDE_DE_TI" className="mb-8">
          <h2 className="text-2xl font-bold mb-4">WHAT IS NOT UP TO YOU?</h2>
          <p>
            <strong>The outcome is not up to you, though how you play is.</strong> In a competition, you cannot control your opponent&apos;s skill, the weather, or how the judges score your effort. <strong>We tend to regret past actions, but regret changes nothing.</strong> We can only learn from experience and act wisely in the present moment.
          </p>
          <p>
            <strong>Other people&apos;s opinions are not up to you.</strong> No matter how hard you try to please or influence what others think, their thoughts and judgments lie completely outside your control. <strong>External circumstances are not up to you</strong>: traffic, weather, the economy, other people&apos;s decisions, and unexpected events.
          </p>
          <p>
            <strong>Neither the past nor the future is up to you.</strong> The past has already happened and cannot be altered. The future does not yet exist. All you truly possess is the present—this exact moment in which you choose how to respond.
          </p>
          <blockquote>
            <p>
              Happiness belongs to those who are sufficient unto themselves. Everything that comes from outside is uncertain, fleeting, and troublesome.
            </p>
            <footer>Arthur Schopenhauer.</footer>
          </blockquote>
          <p>
            <strong>Recognizing what is not up to you sets you free.</strong> It lets you release the need to control the uncontrollable and focus all your energy on what you genuinely command: your thoughts, your actions, your values, and your response to the present.
          </p>
          <p>
            To understand this principle better, consider <strong>Cicero&apos;s analogy of the archer</strong> aiming at a target:
          </p>
          <p className="italic">
            The wind, the movement of the target, and the reaction of the spectators are not up to the archer. Once the arrow leaves the bow, it is no longer in the archer&apos;s power and any external factor could alter the result. That should not trouble the archer, because those elements lie completely outside their control.
          </p>
        </section>

        <section id="LLEVALO_A_LA_PRACTICA" className="mb-8">
          <h2 className="text-2xl font-bold mb-4">PUT IT INTO PRACTICE</h2>
          <p>
            Try <strong>writing down everything that is NOT up to you</strong> whenever you feel overwhelmed. This helps you gain perspective on where you place your focus during the day:
          </p>
          <ul className="list-disc pl-6 my-4">
            <li>
              <strong>WHAT YOU CANNOT CONTROL:</strong> other people&apos;s opinions, external circumstances, other people&apos;s suffering, the weather, others&apos; actions, the past, the future, outcomes, and others&apos; decisions.
            </li>
            <li>
              <strong>WHAT YOU CAN CONTROL:</strong> your attitude, how you face situations, your reactions, your thoughts, your self-respect, who you surround yourself with, your values, and your response to the present.
            </li>
          </ul>
          <blockquote>
            <p>
              Suffering does not come from external things, but from our relationship with them. Change your perspective and you will change your experience.
            </p>
            <footer>Arthur Schopenhauer.</footer>
          </blockquote>
        </section>

        <section id="TOMA_RESPONSABILIDAD" className="mb-8">
          <h2 className="text-2xl font-bold mb-4">TAKE RESPONSIBILITY</h2>
          <p className="uppercase font-bold">
            TAKE FULL RESPONSIBILITY FOR YOUR ACTIONS AND YOU WILL NEVER HAVE TO LOOK FOR SOMEONE TO BLAME AGAIN.
          </p>
          <p>
            Finally, we must <strong>accept that not every problem has a solution</strong>, and give ourselves grace when something cannot be fixed. Whenever we have done everything within our power, we should remain calm, because the rest lies beyond our control.
          </p>
          <p>
            When something happens, ask yourself: <strong>What is NOT under my control?</strong> Identify everything outside your power and accept it. Then focus on what you can control: your response, your attitude, and your actions.
          </p>
          <p className="font-bold">
            Start applying <strong>healthy behavior patterns</strong> in your daily life.
          </p>
          <SocialButtons />
        </section>
      </article>
    );
  }

  return (
    <article className="article-content max-w-none mx-auto">
      <section id="LOS_PATRONES_DEL_COMPORTAMIENTO" className="mb-8">
        <h2 className="text-2xl font-bold mb-4">LOS PATRONES DEL COMPORTAMIENTO</h2>
        <p>
          A lo largo de nuestra vida, desarrollamos <strong>patrones de comportamiento</strong> que determinan cómo respondemos ante las diferentes situaciones que enfrentamos. Estos patrones, aunque muchas veces los adoptamos de forma inconsciente, <strong>enmarcan nuestra forma de vivir</strong> y definen la calidad de nuestras experiencias.
        </p>
        <p>
          El filósofo <strong>Epicteto</strong> nos enseñó en su <strong>Manual de vida</strong> que debemos distinguir entre lo que está bajo nuestro control y lo que no. Esta distinción fundamental es la base para desarrollar <strong>patrones de comportamiento saludables</strong> que nos permitan vivir con mayor serenidad y efectividad.
        </p>
        <blockquote>
          <p>De nosotros dependen el juicio, el impulso, el deseo, el rechazo, y en una palabra, cuanto es asunto nuestro. Y no dependen de nosotros el cuerpo, la hacienda, la reputación, los cargos y en una palabra, cuanto no es asunto nuestro.</p>
          <footer>Epicteto.</footer>
        </blockquote>
        <div className="flex justify-center my-6">
          <Image
            src="https://images.unsplash.com/photo-1455390582262-044cdead277a?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=1000&q=80"
            alt="Dicotomía de control - Escritura y reflexión"
            width={600}
            height={400}
            className="max-w-full h-auto rounded-lg"
          />
        </div>
      </section>

      <section id="ABUNDANCIA_Y_ESCASEZ" className="mb-8">
        <h2 className="text-2xl font-bold mb-4">ABUNDANCIA Y ESCASEZ</h2>
        <p>
          La mentalidad de <strong>abundancia (plenty)</strong> versus <strong>escasez (scarcity)</strong> o <strong>vacío (void)</strong> es fundamental para entender cómo percibimos el mundo y nuestras posibilidades. La <strong>abundancia</strong> representa la creencia de que hay suficientes recursos, oportunidades y posibilidades para todos, mientras que la <strong>escasez</strong> o el <strong>vacío</strong> reflejan la percepción de limitación, carencia y miedo a perder lo que tenemos.
        </p>
        <p>
          Cuando operamos desde una mentalidad de <strong>abundancia</strong>, reconocemos que el universo está lleno de posibilidades infinitas. No competimos por recursos limitados, sino que colaboramos y creamos valor juntos. Esta perspectiva nos permite <strong>compartir generosamente</strong>, celebrar el éxito de otros y ver oportunidades donde otros solo ven obstáculos.
        </p>
        <p>
          Por el contrario, la mentalidad de <strong>escasez o vacío</strong> nos lleva a creer que hay una cantidad limitada de éxito, amor, dinero o reconocimiento disponible. Esta perspectiva genera <strong>miedo, competencia destructiva y avaricia</strong>. Cuando pensamos que hay poco para todos, nos aferramos a lo que tenemos, nos volvemos celosos del éxito ajeno y perdemos la capacidad de ver las oportunidades que nos rodean.
        </p>
        <p>
          <strong>La mayoría de personas viven desde la escasez sin darse cuenta</strong>. Se preocupan constantemente por lo que les falta, comparan sus vidas con las de otros y sienten que nunca tienen suficiente. <strong>¿Cuántas veces has dejado de compartir conocimiento, recursos u oportunidades por miedo a que otros te superen?</strong> Esta mentalidad de escasez ha causado mucho sufrimiento innecesario, creando divisiones y limitando nuestro potencial colectivo.
        </p>
        <p>
          <strong>Encajar es igual a someterse</strong>. Cuando intentamos encajar en grupos, sistemas o expectativas que no nos representan, estamos renunciando a nuestra autenticidad. La presión social para conformarnos nos lleva a abandonar nuestros valores, nuestras pasiones y nuestra verdadera esencia. <strong>La abundancia real viene de ser fiel a ti mismo</strong>, no de adaptarte a lo que otros esperan. Cada vez que te sometes para encajar, pierdes un pedazo de tu identidad y te alejas de la vida que realmente quieres vivir.
        </p>
        <blockquote>
          <p>La abundancia no se trata de tener más, sino de ser más. Cuando cambias tu mentalidad de escasez a abundancia, descubres que siempre hay suficiente para todos.</p>
          <footer>Sabiduría estoica.</footer>
        </blockquote>
      </section>

      <section id="AHORRATE_DISGUSTOS_INUTILES" className="mb-8">
        <h2 className="text-2xl font-bold mb-4">AHÓRRATE DISGUSTOS INÚTILES</h2>
        <p>
          <strong>Aprende a diferenciar lo que está en tu mano</strong> de lo que no de manera rápida y eficaz. No pierdas tiempo en maldecir acontecimientos fuera de tu control. <strong>Tus valores y principios</strong> por los que te riges, como la honestidad, la confianza, el compromiso, la disciplina y la proactividad, forman parte de las acciones que <strong>están bajo tu control.</strong>
        </p>
        <p>
          Imagina que en el trayecto al trabajo te encuentras en una retención de tráfico. Tocar el claxon y estresarte no hará que el tráfico vaya más fluido, pero sí te traerá un mal humor que te acompañará durante el resto de la mañana y te condicionará el rendimiento en tu trabajo. Si en lugar de eso te <strong>centras</strong> en permanecer tranquilo, aprovechas para escuchar música, un podcast o simplemente organizar mentalmente tu día, te ahorrarás un gasto de energía inútil y llegarás a tu destino en un estado mental mucho más productivo.
        </p>
        <blockquote>
          <p>La vida es un negocio que no cubre los gastos. El sufrimiento es la regla, no la excepción. Pero podemos elegir cómo respondemos a ese sufrimiento.</p>
          <footer>Arthur Schopenhauer.</footer>
        </blockquote>
        <div className="flex justify-center my-6">
          <Image
            src="https://images.unsplash.com/photo-1481627834876-b7833e8f5570?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=1000&q=80"
            alt="Aprende a bailar bajo la lluvia"
            width={600}
            height={600}
            className="max-w-full h-auto rounded-lg"
          />
        </div>
      </section>

      <section id="QUE_NO_DEPENDE_DE_TI" className="mb-8">
        <h2 className="text-2xl font-bold mb-4">¿QUÉ NO DEPENDE DE TI?</h2>
        <p>
          <strong>No depende de ti el resultado, aunque sí cómo juegas</strong>. En una competición, no está en tu mano que el contrincante tenga mejores habilidades, ni que el clima sea favorable, ni que el jurado valore tu esfuerzo. Si hay una tormenta, por mucho que te quejes sobre el tiempo, no cambiará. <strong>Tendemos a lamentarnos de las actuaciones del pasado, pero de nada sirve.</strong> Si a causa de una caída nos lesionamos, eso ya pasó. No podemos cambiar lo que ocurrió, solo aprender de esa experiencia y obrar bien en el momento presente.
        </p>
        <p>
          <strong>No depende de ti la opinión de los demás</strong>. Por más que intentes agradar, controlar o influir en lo que otros piensan de ti, sus pensamientos y juicios están completamente fuera de tu control. <strong>No depende de ti las circunstancias externas</strong>: el tráfico, el clima, la economía, las decisiones de otros, los imprevistos. Todas estas cosas escapan de tu esfera de influencia.
        </p>
        <p>
          <strong>No depende de ti el pasado ni el futuro</strong>. El pasado ya ocurrió y no puedes modificarlo. El futuro aún no existe y está lleno de incertidumbre. Lo único que realmente tienes es el presente, este momento exacto en el que puedes elegir cómo responder.
        </p>
        <blockquote>
          <p>La felicidad pertenece a aquellos que se bastan a sí mismos. Todo lo que viene del exterior es poco seguro, efímero y problemático.</p>
          <footer>Arthur Schopenhauer.</footer>
        </blockquote>
        <p>
          Esta <strong>herramienta</strong> es un principio fundamental del <strong>estoicismo</strong> que te permite empezar a ser verdaderamente consciente de ti mismo y de tu poder real.
        </p>
        <p>
          <strong>El estoicismo busca que te diferencies</strong> y que desarrolles tu propio criterio. Si te centras en lo que no depende de ti, generarás frustración y ansiedad, malgastando energía y esfuerzos en una batalla que, antes de comenzar, ya está perdida.
        </p>
        <p>
          <strong>Reconocer lo que no depende de ti te libera</strong>. Te permite soltar la necesidad de controlar lo incontrolable y enfocar toda tu energía en aquello sobre lo que sí tienes poder: tus pensamientos, tus acciones, tus valores y tu respuesta al presente.
        </p>
        <p>
          Para comprender mejor este principio, pensemos en la <strong>analogía que utiliza Cicerón del arquero</strong>, que quiere alcanzar un objetivo con su arco.
        </p>
        <p className="italic">
          No depende de él el viento, ni el movimiento del objetivo, ni la reacción de quienes observan. Una vez que suelta la flecha, ésta dejará de estar en su poder y cualquier elemento externo podría alterar el resultado. Esto no debería preocupar al arquero, ya que son elementos que se encuentran completamente fuera de su control.
        </p>
      </section>

      <section id="LLEVALO_A_LA_PRACTICA" className="mb-8">
        <h2 className="text-2xl font-bold mb-4">LLÉVALO A LA PRÁCTICA</h2>
        <p>
          Te propongo que <strong>escribas primero todo lo que NO depende de ti</strong> cuando notes que tienes muchas situaciones que abordar. Esto te <strong>ayudará</strong> a tomar perspectiva sobre dónde pones el foco a lo largo del día y a liberarte de la carga de intentar controlar lo incontrolable. Aquí tienes unos ejemplos:
        </p>
        <ul className="list-disc pl-6 my-4">
          <li><strong>AQUELLO QUE NO PUEDES CONTROLAR:</strong> la opinión de los demás, las circunstancias externas, el sufrimiento de los demás, el clima, los actos de los demás, el pasado, el futuro, los resultados, las decisiones de otros, etc.</li>
          <li><strong>AQUELLO QUE SÍ PUEDES CONTROLAR:</strong> tu actitud, cómo afrontas las situaciones, tus reacciones, tus pensamientos, tu amor propio, de quién te rodeas, tus valores, tu respuesta al presente, etc.</li>
        </ul>
        <blockquote>
          <p>El dolor es positivo; el placer, meramente negativo. El sufrimiento no viene de las cosas externas, sino de nuestra relación con ellas. Cambia tu perspectiva y cambiarás tu experiencia.</p>
          <footer>Arthur Schopenhauer.</footer>
        </blockquote>
      </section>

      <section id="TOMA_RESPONSABILIDAD" className="mb-8">
        <h2 className="text-2xl font-bold mb-4">TOMA RESPONSABILIDAD</h2>
        <p className="uppercase font-bold">
          HAZTE EL MÁXIMO RESPONSABLE DE TUS ACCIONES Y NUNCA MÁS TENDRÁS QUE BUSCAR CULPABLES.
        </p>
        <p>
          Por último, debemos <strong>ser conscientes de que no todos los problemas tienen solución</strong>, y debemos darnos margen si no logramos resolver algo. Siempre que hayamos hecho todo lo que está en nuestra mano, debemos permanecer tranquilos, pues el resto escapa de nuestro control.
        </p>
        <p>
          Cuando algo te ocurra, pregúntate: <strong>¿Qué es lo que NO está bajo mi control?</strong> Identifica todo aquello que escapa de tu poder y acéptalo. Luego, enfócate en lo que sí puedes controlar: tu respuesta, tu actitud y tus acciones. Actúa en consecuencia y verás cómo los patrones de comportamiento que desarrolles te llevarán a una vida más serena y efectiva.
        </p>
        <p className="font-bold">
          Empieza a aplicar <strong>los patrones del comportamiento</strong> en tu vida.
        </p>
        <SocialButtons />
      </section>
    </article>
  );
}

function SocialButtons() {
  return (
    <div className="flex space-x-4 mt-8">
      <Link
        href="https://www.instagram.com/brian_mep/"
        target="_blank"
        rel="noopener noreferrer"
        className="bg-gradient-to-r from-purple-500 to-pink-500 !text-white !no-underline px-4 py-2 rounded-md hover:from-purple-600 hover:to-pink-600 transition-all flex items-center gap-2"
      >
        <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
          <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z" />
        </svg>
        Instagram
      </Link>
      <Link
        href="https://x.com/ian_dvp"
        target="_blank"
        rel="noopener noreferrer"
        className="bg-[#1DA1F2] !text-white !no-underline px-4 py-2 rounded-md hover:bg-[#1a8cd8] transition-all flex items-center gap-2"
      >
        <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
          <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
        </svg>
        Twitter
      </Link>
    </div>
  );
}
