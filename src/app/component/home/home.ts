import {
  AfterViewInit,
  Component,
  ElementRef,
  OnDestroy,
  ViewChild,
  computed,
  signal
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import AOS from 'aos';
import * as THREE from 'three';
import lottie, { type AnimationItem } from 'lottie-web';

interface CarePathway {
  id: string;
  title: string;
  description: string;
  tag: string;
  icon: string;
  linkLabel: string;
  tone: 'rose' | 'mint' | 'violet' | 'blue';
}

interface DoctorProfile {
  name: string;
  role: string;
  image: string;
  alt: string;
}

interface JournalArticle {
  category: string;
  readTime: string;
  title: string;
  summary: string;
  image: string;
  alt: string;
}
interface CarePlan {
  id: string;
  name: string;
  tagline: string;
  description: string;
  priceLabel: string;
  priceNote: string;
  icon: string;
  tone: 'rose' | 'violet' | 'mint';
  highlights: string[];
}

interface PlanComparison {
  feature: string;
  values: string[];
}
type TrimesterId = 1 | 2 | 3;

interface TrimesterPhase {
  id: TrimesterId;
  number: string;
  name: string;
  weekRange: string;
  duration: number;
  selectWeek: number;
  tagline: string;
  headline: string;
  summary: string;
  focusAreas: string[];
  tone: 'rose' | 'violet' | 'mint';
}

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './home.html',
  styleUrl: './home.css'
})
export class Home implements AfterViewInit, OnDestroy {
  @ViewChild('pageRoot', { static: true }) pageRoot!: ElementRef<HTMLElement>;
  @ViewChild('heroCanvas', { static: true }) heroCanvas!: ElementRef<HTMLCanvasElement>;
  @ViewChild('lottieMark', { static: true }) lottieMark!: ElementRef<HTMLDivElement>;

  readonly selectedWeek = signal(12);
  readonly activeStory = signal(0);
  readonly appointmentMessage = signal('');
  readonly isSubmitting = signal(false);
  readonly weekProgress = computed(() => ((this.selectedWeek() - 4) / 36) * 100);

  readonly today = this.toLocalDateString(new Date());
  readonly weekMarkers = [4, 9, 13, 18, 22, 27, 31, 36, 40];
  readonly selectedPlan = signal('');

  readonly marqueeItems = [
    'CARE THAT LISTENS',
    'GUIDANCE THAT EMPOWERS',
    'SUPPORT THAT CONTINUES',
    'WOMEN AT THE CENTRE',
    'CARE THAT LISTENS',
    'GUIDANCE THAT EMPOWERS',
    'SUPPORT THAT CONTINUES',
    'WOMEN AT THE CENTRE'
  ];
  // TRIMESTER DATA

  readonly trimesterPhases: TrimesterPhase[] = [
    {
      id: 1,
      number: '01',
      name: 'First trimester',
      weekRange: 'Weeks 1–13',
      duration: 13,
      selectWeek: 8,

      tagline: 'A new chapter begins',

      headline: 'Start with the questions that matter.',

      summary:
        'The early weeks can bring new questions and decisions. Use appointments to talk through your health history, concerns and care options.',

      focusAreas: [
        'Share your health history and questions',
        'Discuss the checks and appointments relevant to you',
        'Build a care plan with your clinician'
      ],

      tone: 'rose'
    },

    {
      id: 2,
      number: '02',
      name: 'Second trimester',
      weekRange: 'Weeks 14–27',
      duration: 14,
      selectWeek: 20,

      tagline: 'Find your rhythm',

      headline: 'Make space for changing needs.',

      summary:
        'As pregnancy progresses, your questions may change too. Keep talking with your care team about appointments, wellbeing and what comes next.',

      focusAreas: [
        'Discuss questions from your routine visits',
        'Review relevant screening or test results',
        'Talk about comfort, activity and wellbeing'
      ],

      tone: 'violet'
    },

    {
      id: 3,
      number: '03',
      name: 'Third trimester',
      weekRange: 'Weeks 28–40+',
      duration: 13,
      selectWeek: 34,

      tagline: 'Prepare for what is next',

      headline: 'Feel supported as plans take shape.',

      summary:
        'The final stretch is a chance to discuss birth preferences, practical preparation and the support you may want after delivery.',

      focusAreas: [
        'Talk through birth preferences and preparation',
        'Ask your clinician which warning signs need prompt care',
        'Plan postnatal and newborn support'
      ],

      tone: 'mint'
    }
  ];

  // CURRENT TRIMESTER

  readonly activeTrimester = computed<TrimesterId>(() => {

    const week = this.selectedWeek();

    if (week <= 13) return 1;

    if (week <= 27) return 2;

    return 3;
  });

  // CURRENT TRIMESTER DETAILS

  readonly activeTrimesterPhase = computed<TrimesterPhase>(() => {

    return (
      this.trimesterPhases.find(
        phase => phase.id === this.activeTrimester()
      ) ?? this.trimesterPhases[0]!
    );

  });
  readonly carePlans: CarePlan[] = [
    {
      id: 'essentials',
      name: 'Essentials',
      tagline: 'A thoughtful place to begin',
      description:
        'A simple starting point for organising your questions and understanding possible next steps.',
      priceLabel: 'Custom quote',
      priceNote: 'Discuss your needs with our care team',
      icon: '✧',
      tone: 'rose',
      highlights: [
        'Initial needs conversation',
        'Personalised next-step overview',
        'Care questions checklist'
      ]
    },
    {
      id: 'guided',
      name: 'Guided Journey',
      tagline: 'Support through key milestones',
      description:
        'A structured set of conversations for people who value guidance as their journey progresses.',
      priceLabel: 'Custom quote',
      priceNote: 'Discuss your needs with our care team',
      icon: '✿',
      tone: 'violet',
      highlights: [
        'Everything in Essentials',
        'Pregnancy milestone discussions',
        'Birth-preparation conversation',
        'Guided next-step planning'
      ]
    },
    {
      id: 'continuity',
      name: 'Continuity',
      tagline: 'Connected conversations beyond birth',
      description:
        'An example pathway for families who want to discuss support across pregnancy and the postnatal period.',
      priceLabel: 'Custom quote',
      priceNote: 'Discuss your needs with our care team',
      icon: '◈',
      tone: 'mint',
      highlights: [
        'Everything in Guided Journey',
        'Postnatal support discussion',
        'Follow-up planning conversation',
        'Personalised support summary'
      ]
    }
  ];

  readonly planComparison: PlanComparison[] = [
    {
      feature: 'Initial needs conversation',
      values: ['Included', 'Included', 'Included']
    },
    {
      feature: 'Personalised next-step overview',
      values: ['Included', 'Included', 'Included']
    },
    {
      feature: 'Pregnancy milestone discussions',
      values: ['—', 'Included', 'Included']
    },
    {
      feature: 'Birth-preparation conversation',
      values: ['—', 'Included', 'Included']
    },
    {
      feature: 'Postnatal support discussion',
      values: ['Optional', 'Optional', 'Included']
    },
    {
      feature: 'Follow-up planning',
      values: ['Standard', 'Guided', 'Continuity']
    }
  ];

  readonly journeyStage = computed(() => {
    const week = this.selectedWeek();

    if (week <= 13) {
      return {
        name: 'FIRST TRIMESTER',
        title: 'A new chapter begins.',
        note: 'A good time to talk through your questions, understand your care options and plan your next conversation.'
      };
    }

    if (week <= 27) {
      return {
        name: 'SECOND TRIMESTER',
        title: 'Finding your rhythm.',
        note: 'Your needs may change as the weeks progress. Keep a list of questions and discuss them with your care professional.'
      };
    }

    return {
      name: 'THIRD TRIMESTER',
      title: 'Getting ready for what is next.',
      note: 'Use this time to discuss birth preferences, practical preparation and the support you may want after delivery.'
    };
  });

  readonly services: CarePathway[] = [
    {
      id: 'womens-health',
      title: "Women's wellness",
      description: 'Thoughtful conversations and care for the health questions that matter through different life stages.',
      tag: 'PREVENTION & WELLNESS',
      icon: '✺',
      linkLabel: 'Explore wellness',
      tone: 'violet'
    },
    {
      id: 'pregnancy',
      title: 'Pregnancy care',
      description: 'A connected care experience with guidance, check-ins and space for every question along the way.',
      tag: 'BEFORE & DURING PREGNANCY',
      icon: '✿',
      linkLabel: 'Explore pregnancy care',
      tone: 'rose'
    },
    {
      id: 'birth-preparation',
      title: 'Birth preparation',
      description: 'Prepare for the conversations, choices and practical details that can help you feel more informed.',
      tag: 'PREPARATION & SUPPORT',
      icon: '◌',
      linkLabel: 'Prepare with us',
      tone: 'mint'
    },
    {
      id: 'postnatal',
      title: 'Postnatal support',
      description: 'Support for recovery, adjustment and the many questions that can arrive after your baby is born.',
      tag: 'AFTER THE BIRTH',
      icon: '✧',
      linkLabel: 'Discover support',
      tone: 'blue'
    }
  ];

  readonly carePrinciples = [
    {
      number: '01',
      title: 'We make time to listen',
      description: 'Your questions and priorities help shape each conversation.'
    },
    {
      number: '02',
      title: 'We make information clearer',
      description: 'Understand your options and take part in shared decisions.'
    },
    {
      number: '03',
      title: 'We look beyond one visit',
      description: 'Care conversations that consider the next chapter, too.'
    }
  ];

  // Demo profiles only. Replace names, credentials and photos with verified clinic information.
  readonly doctors: DoctorProfile[] = [
    {
      name: 'Dr. Ananya Rao',
      role: 'Obstetrics & Gynaecology',
      image: 'https://images.unsplash.com/photo-1559839734-2b71ea197ec2?auto=format&fit=crop&w=850&q=85',
      alt: 'Demo portrait of a woman healthcare professional'
    },
    {
      name: 'Dr. Arjun Menon',
      role: 'Maternal Health',
      image: 'https://images.unsplash.com/photo-1612349317150-e413f6a5b16d?auto=format&fit=crop&w=850&q=85',
      alt: 'Demo portrait of a man healthcare professional'
    },
    {
      name: 'Dr. Meera Iyer',
      role: 'Postnatal & Newborn Care',
      image: 'https://images.unsplash.com/photo-1594824476967-48c8b964273f?auto=format&fit=crop&w=850&q=85',
      alt: 'Demo portrait of a woman care professional'
    }
  ];

  // Illustrative sample quotes. Publish only testimonials approved by the clinic and patients.
  readonly stories = [
    {
      quote: 'I felt comfortable asking the questions I had been carrying around. The conversations helped me understand what to ask next.',
      name: 'A mother in our care',
      label: 'Illustrative pregnancy-care story'
    },
    {
      quote: 'The experience felt more personal. I had a clearer idea of the next steps and who I could speak to.',
      name: 'A new parent',
      label: 'Illustrative care experience'
    },
    {
      quote: 'I appreciated having a place to talk through the changes and questions that came after birth.',
      name: 'A growing family',
      label: 'Illustrative postnatal story'
    }
  ];

  readonly currentStory = computed(() => this.stories[this.activeStory()]);

  readonly articles: JournalArticle[] = [
    {
      category: 'FIRST VISIT',
      readTime: '5 MIN READ',
      title: 'A few questions to take to your first appointment',
      summary: 'A practical prompt list to help you make the most of a conversation with your care professional.',
      image: 'https://images.unsplash.com/photo-1559839734-2b71ea197ec2?auto=format&fit=crop&w=950&q=85',
      alt: 'Healthcare professional in a bright consultation space'
    },
    {
      category: 'WELLBEING',
      readTime: '4 MIN READ',
      title: 'Making a little more room for rest',
      summary: 'Gentle ideas for noticing what you need and asking for practical support during a changing season.',
      image: 'https://images.unsplash.com/photo-1511895426328-dc8714191300?auto=format&fit=crop&w=950&q=85',
      alt: 'Parent and child sharing a quiet moment'
    },
    {
      category: 'AFTER BIRTH',
      readTime: '6 MIN READ',
      title: 'Building your support circle for the early days',
      summary: 'Think about the people, information and everyday help that may make the transition feel more supported.',
      image: 'https://images.unsplash.com/photo-1519689680058-324335c77eba?auto=format&fit=crop&w=950&q=85',
      alt: 'Soft, natural-light newborn and family scene'
    }
  ];

  readonly appointmentForm: FormGroup;

  private readonly reducedMotion =
    typeof window !== 'undefined' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  private lenis?: Lenis;
  private gsapContext?: gsap.Context;
  private renderer?: THREE.WebGLRenderer;
  private sceneGroup?: THREE.Group;
  private resizeObserver?: ResizeObserver;
  private lottieAnimation?: AnimationItem;
  private formTimer?: ReturnType<typeof setTimeout>;
  private readonly lenisTick = (time: number): void => this.lenis?.raf(time * 1000);

  constructor(private readonly fb: FormBuilder) {
    this.appointmentForm = this.fb.group({
      name: ['', [Validators.required, Validators.minLength(2)]],
      email: ['', [Validators.required, Validators.email]],
      phone: ['', [Validators.required, Validators.pattern(/^[0-9+()\-\s]{8,16}$/)]],
      care: ['Pregnancy care', Validators.required],
      date: ['', Validators.required],
      message: ['']
    });
  }

  ngAfterViewInit(): void {
    this.initAos();
    this.initLenis();
    this.initGsap();
    this.initThreeScene();
    this.initLottie();
  }

  ngOnDestroy(): void {
    if (this.formTimer) clearTimeout(this.formTimer);

    this.gsapContext?.revert();
    gsap.ticker.remove(this.lenisTick);
    this.lenis?.destroy();
    this.lenis = undefined;

    this.resizeObserver?.disconnect();
    if (this.renderer) {
      this.renderer.setAnimationLoop(null);
      this.renderer.dispose();
      this.renderer.forceContextLoss();
      this.renderer = undefined;
    }
    this.sceneGroup = undefined;

    this.lottieAnimation?.destroy();
    this.lottieAnimation = undefined;
  }

  chooseWeek(value: number | string): void {
    const week = Math.min(40, Math.max(4, Number(value) || 4));
    this.selectedWeek.set(week);
  }

  previousStory(): void {
    this.activeStory.update((index) => (index + this.stories.length - 1) % this.stories.length);
  }

  nextStory(): void {
    this.activeStory.update((index) => (index + 1) % this.stories.length);
  }

  submitAppointment(): void {
    this.appointmentMessage.set('');

    if (this.appointmentForm.invalid) {
      this.appointmentForm.markAllAsTouched();
      this.appointmentMessage.set('Please review the highlighted fields and complete the required details.');
      return;
    }

    this.isSubmitting.set(true);
    if (this.formTimer) clearTimeout(this.formTimer);

    // Demo-only validation. Connect this method to a secure booking API before collecting real patient details.
    this.formTimer = setTimeout(() => {
      this.isSubmitting.set(false);
      this.appointmentMessage.set('Demo validation complete. No appointment has been booked; connect your clinic booking API to submit this request.');
    }, 500);
  }

  private toLocalDateString(date: Date): string {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  }

  private initAos(): void {
    AOS.init({
      duration: 850,
      easing: 'ease-out-cubic',
      once: true,
      offset: 75,
      disable: this.reducedMotion
    });
    AOS.refreshHard();
  }

  private initLenis(): void {
    if (this.reducedMotion) return;

    this.lenis = new Lenis({
      duration: 1.1,
      smoothWheel: true,
      anchors: true,
      wheelMultiplier: 0.85,
      touchMultiplier: 1.15
    });

    this.lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add(this.lenisTick);
    gsap.ticker.lagSmoothing(0);
  }


  private initGsap(): void {
    gsap.registerPlugin(ScrollTrigger);

    this.gsapContext = gsap.context(() => {
      if (this.reducedMotion) return;

      const intro = gsap.timeline({ defaults: { ease: 'power3.out' } });
      intro
        .from('.hero-copy .reveal-item', {
          y: 36,
          opacity: 0,
          duration: 0.9,
          stagger: 0.13
        })
        .from('.hero-image-frame', {
          y: 35,
          opacity: 0,
          scale: 0.94,
          duration: 1.15
        }, '-=0.75')
        .from('.hero-float-card, .hero-side-card', {
          y: 22,
          opacity: 0,
          stagger: 0.15,
          duration: 0.65
        }, '-=0.55');

      gsap.to('.hero-float-card', {
        y: -12,
        duration: 2.8,
        repeat: -1,
        yoyo: true,
        ease: 'sine.inOut'
      });

      gsap.to('.hero-side-card', {
        y: 10,
        duration: 3.4,
        repeat: -1,
        yoyo: true,
        ease: 'sine.inOut'
      });

      this.pageRoot.nativeElement.querySelectorAll<HTMLElement>('.motion-reveal').forEach((element) => {
        gsap.fromTo(element,
          { y: 42, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 0.9,
            ease: 'power2.out',
            scrollTrigger: { trigger: element, start: 'top 88%', once: true }
          }
        );
      });

      gsap.to('.journey-background-orb', {
        y: (index) => index === 0 ? -55 : 45,
        x: (index) => index === 0 ? 30 : -25,
        duration: 5,
        repeat: -1,
        yoyo: true,
        ease: 'sine.inOut',
        stagger: 0.5
      });
    }, this.pageRoot.nativeElement);

    ScrollTrigger.refresh();
  }

  private initThreeScene(): void {
    const canvas = this.heroCanvas?.nativeElement;
    const host = canvas?.parentElement;
    if (!canvas || !host) return;

    let renderer: THREE.WebGLRenderer | undefined;

    try {
      const width = Math.max(host.clientWidth, 1);
      const height = Math.max(host.clientHeight, 1);
      const scene = new THREE.Scene();
      const camera = new THREE.PerspectiveCamera(38, width / height, 0.1, 100);
      camera.position.set(0, 0, 6.2);

      renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: 'low-power' });
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
      renderer.setSize(width, height, false);
      renderer.setClearColor(0x000000, 0);
      renderer.outputColorSpace = THREE.SRGBColorSpace;
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure = 1.15;
      this.renderer = renderer;

      scene.add(new THREE.AmbientLight(0xffffff, 1.35));
      const keyLight = new THREE.PointLight(0xffb8ce, 3.5, 18);
      keyLight.position.set(2.8, 2.4, 3.5);
      scene.add(keyLight);
      const mintLight = new THREE.PointLight(0x8de4d1, 2.8, 16);
      mintLight.position.set(-3, -1.5, 2.5);
      scene.add(mintLight);

      const group = new THREE.Group();
      scene.add(group);
      this.sceneGroup = group;

      const coreGeometry = new THREE.IcosahedronGeometry(0.92, 5);
      const coreMaterial = new THREE.MeshPhysicalMaterial({
        color: 0xf6a9c0,
        metalness: 0.16,
        roughness: 0.16,
        transmission: 0.32,
        thickness: 1.1,
        clearcoat: 1,
        clearcoatRoughness: 0.08,
        transparent: true,
        opacity: 0.9
      });
      const core = new THREE.Mesh(coreGeometry, coreMaterial);
      group.add(core);

      const wire = new THREE.Mesh(
        new THREE.IcosahedronGeometry(1.08, 2),
        new THREE.MeshBasicMaterial({ color: 0xffd7e5, wireframe: true, transparent: true, opacity: 0.23 })
      );
      group.add(wire);

      const ringMaterialA = new THREE.MeshBasicMaterial({ color: 0xf1a4c1, transparent: true, opacity: 0.82 });
      const ringMaterialB = new THREE.MeshBasicMaterial({ color: 0x9be4d2, transparent: true, opacity: 0.72 });
      const ringA = new THREE.Mesh(new THREE.TorusGeometry(1.55, 0.012, 10, 150), ringMaterialA);
      const ringB = new THREE.Mesh(new THREE.TorusGeometry(1.27, 0.009, 10, 130), ringMaterialB);
      ringA.rotation.set(0.7, 0.2, -0.35);
      ringB.rotation.set(1.2, -0.45, 0.65);
      group.add(ringA, ringB);

      const satelliteGeometry = new THREE.SphereGeometry(0.09, 24, 24);
      const satelliteMaterial = new THREE.MeshStandardMaterial({ color: 0xffe8b7, emissive: 0xd17a98, emissiveIntensity: 0.55, roughness: 0.25 });
      const satellites = [0, 1, 2].map((index) => {
        const satellite = new THREE.Mesh(satelliteGeometry, satelliteMaterial);
        satellite.userData['phase'] = index * (Math.PI * 2 / 3);
        group.add(satellite);
        return satellite;
      });

      const particleCount = 260;
      const particlePositions = new Float32Array(particleCount * 3);
      for (let i = 0; i < particleCount; i++) {
        const radius = 1.8 + Math.random() * 1.1;
        const theta = Math.random() * Math.PI * 2;
        const phi = Math.acos(2 * Math.random() - 1);
        particlePositions[i * 3] = radius * Math.sin(phi) * Math.cos(theta);
        particlePositions[i * 3 + 1] = radius * Math.sin(phi) * Math.sin(theta);
        particlePositions[i * 3 + 2] = radius * Math.cos(phi);
      }

      const particleGeometry = new THREE.BufferGeometry();
      particleGeometry.setAttribute('position', new THREE.BufferAttribute(particlePositions, 3));
      const particles = new THREE.Points(
        particleGeometry,
        new THREE.PointsMaterial({ color: 0xffc4d9, size: 0.022, transparent: true, opacity: 0.75, sizeAttenuation: true })
      );
      scene.add(particles);

      const clock = new THREE.Clock();
      renderer.setAnimationLoop(() => {
        const elapsed = clock.getElapsedTime();
        if (!this.reducedMotion) {
          group.rotation.y = elapsed * 0.16;
          group.rotation.x = Math.sin(elapsed * 0.28) * 0.12;
          ringA.rotation.z += 0.0009;
          ringB.rotation.x += 0.0007;
          core.scale.setScalar(1 + Math.sin(elapsed * 1.25) * 0.025);
          satellites.forEach((satellite) => {
            const angle = elapsed * 0.55 + satellite.userData['phase'];
            satellite.position.set(Math.cos(angle) * 1.72, Math.sin(angle * 1.15) * 0.35, Math.sin(angle) * 1.15);
          });
          particles.rotation.y = elapsed * 0.025;
        }
        renderer?.render(scene, camera);
      });

      this.resizeObserver = new ResizeObserver(() => {
        const nextWidth = Math.max(host.clientWidth, 1);
        const nextHeight = Math.max(host.clientHeight, 1);
        camera.aspect = nextWidth / nextHeight;
        camera.updateProjectionMatrix();
        renderer?.setSize(nextWidth, nextHeight, false);
      });
      this.resizeObserver.observe(host);
    } catch (error) {
      console.warn('BloomCare 3D scene could not be initialized:', error);
      renderer?.dispose();
    }
  }

  private initLottie(): void {
    const host = this.lottieMark?.nativeElement;
    if (!host) return;

    try {
      this.lottieAnimation = lottie.loadAnimation({
        container: host,
        renderer: 'svg',
        loop: true,
        autoplay: !this.reducedMotion,
        path: '/assets/bloom-pulse.json'
      });
    } catch (error) {
      console.warn('BloomCare Lottie detail could not be initialized:', error);
    }
  }
  choosePlan(planName: string): void {

    this.selectedPlan.set(planName);

    this.appointmentForm.patchValue({
      care: 'Pregnancy care',
      message: `I'd like to discuss the ${planName} maternity support plan.`
    });

    if (this.lenis) {
      this.lenis.scrollTo('#appointment');
    } else {
      document.getElementById('appointment')
        ?.scrollIntoView({
          behavior: 'smooth',
          block: 'start'
        });
    }
  }

}
