/* =====================================================
   EcoFavela – Lógica do Site (Versão Final)
   ===================================================== */

document.addEventListener('DOMContentLoaded', () => {

  /* 1. MENU HAMBÚRGUER */
  const hamburger = document.getElementById('hamburger');
  const nav = document.getElementById('nav');
  if (hamburger) {
    hamburger.addEventListener('click', () => {
      const aberto = nav.classList.toggle('open');
      hamburger.setAttribute('aria-expanded', aberto);
    });
  }

  /* 2. CARROSSEL */
  const projetos = [
    { img: 'https://images.unsplash.com/photo-1416879595882-3373a0480b5b?auto=format&fit=crop&w=1200&q=80', titulo: 'Hortas Comunitárias', desc: 'Cultivo de alimentos orgânicos em espaços urbanos.' },
    { img: 'https://images.unsplash.com/photo-1532996122724-e3c354a0b15b?auto=format&fit=crop&w=1200&q=80', titulo: 'Coleta Seletiva', desc: 'Pontos de coleta e educação sobre separação de resíduos.' },
    { img: 'https://images.unsplash.com/photo-1604187351574-c75ca79f5807?auto=format&fit=crop&w=1200&q=80', titulo: 'Oficinas de Reciclagem', desc: 'Transformação de resíduos em arte e renda.' },
    { img: 'https://images.unsplash.com/photo-1618477461853-cf6ed80faba5?auto=format&fit=crop&w=1200&q=80', titulo: 'Mutirões de Limpeza', desc: 'Ações coletivas de limpeza de rios e ruas.' }
  ];

  const track = document.getElementById('carouselTrack');
  const dotsContainer = document.getElementById('carouselDots');
  let index = 0;
  let autoPlay;

  if (track && dotsContainer) {
    projetos.forEach((p, i) => {
      const slide = document.createElement('div');
      slide.className = 'slide';
      slide.innerHTML = `<img src="${p.img}" alt="${p.titulo}" loading="lazy" /><div class="slide-caption"><h3>${p.titulo}</h3><p>${p.desc}</p></div>`;
      track.appendChild(slide);

      const dot = document.createElement('button');
      dot.className = 'dot' + (i === 0 ? ' active' : '');
      dot.setAttribute('aria-label', `Ir para slide ${i + 1}`);
      dot.addEventListener('click', () => irPara(i));
      dotsContainer.appendChild(dot);
    });

    function irPara(i) {
      index = (i + projetos.length) % projetos.length;
      track.style.transform = `translateX(-${index * 100}%)`;
      document.querySelectorAll('.dot').forEach((d, di) => d.classList.toggle('active', di === index));
    }

    document.getElementById('nextBtn')?.addEventListener('click', () => irPara(index + 1));
    document.getElementById('prevBtn')?.addEventListener('click', () => irPara(index - 1));
    
    function startAutoPlay() { autoPlay = setInterval(() => irPara(index + 1), 5000); }
    function stopAutoPlay() { clearInterval(autoPlay); }
    startAutoPlay();
    document.getElementById('carousel')?.addEventListener('mouseenter', stopAutoPlay);
    document.getElementById('carousel')?.addEventListener('mouseleave', startAutoPlay);
  }

  /* 3. CONTADOR ANIMADO */
  const stats = document.querySelectorAll('.stat-number');
  if (stats.length > 0) {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          const el = entry.target;
          const target = +el.dataset.target;
          let count = 0;
          const speed = target / 50;
          const update = () => {
            count += speed;
            if (count < target) { el.innerText = Math.ceil(count); requestAnimationFrame(update); }
            else { el.innerText = target + '+'; }
          };
          update();
          observer.unobserve(el);
        }
      });
    }, { threshold: 0.5 });
    stats.forEach(stat => observer.observe(stat));
  }

  /* 4. MAPA LEAFLET */
  const mapElement = document.getElementById('map');
  if (mapElement && typeof L !== 'undefined') {
    const map = L.map('map').setView([-22.9068, -43.1729], 11);
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap contributors'
    }).addTo(map);

    const pontos = [
      { lat: -22.9519, lng: -43.2105, nome: 'Complexo do Alemão', desc: 'Coleta Seletiva', tipo: 'green' },
      { lat: -22.9852, lng: -43.1994, nome: 'Rocinha', desc: 'Descarte de Óleo', tipo: 'yellow' },
      { lat: -22.8978, lng: -43.2892, nome: 'Complexo da Maré', desc: 'Reciclagem', tipo: 'brown' },
      { lat: -22.8125, lng: -43.3011, nome: 'Vila Kennedy', desc: 'Coleta Seletiva', tipo: 'green' },
      { lat: -22.8946, lng: -43.2685, nome: 'Jacarezinho', desc: 'Reciclagem', tipo: 'brown' }
    ];

    pontos.forEach(p => {
      const color = p.tipo === 'green' ? '#2E7D32' : (p.tipo === 'yellow' ? '#F9A825' : '#6D4C41');
      const customIcon = L.divIcon({
        className: 'custom-pin',
        html: `<div style="background-color:${color}; width: 22px; height: 22px; border-radius: 50%; border: 3px solid #fff; box-shadow: 0 3px 6px rgba(0,0,0,0.4);"></div>`,
        iconSize: [22, 22],
        iconAnchor: [11, 11]
      });
      L.marker([p.lat, p.lng], { icon: customIcon })
        .addTo(map)
        .bindPopup(`<strong>${p.nome}</strong><br>${p.desc}`);
    });
  }

  /* 5. MÁSCARAS E VIACEP */
  const cepInput = document.getElementById('cep');
  const spinner = document.getElementById('cepSpinner');
  
  if (cepInput) {
    cepInput.addEventListener('input', (e) => {
      let v = e.target.value.replace(/\D/g, '');
      if (v.length > 5) v = v.replace(/^(\d{5})(\d)/, '$1-$2');
      e.target.value = v;
      if (v.length === 9) buscarCEP(v.replace('-', ''));
    });
  }

  async function buscarCEP(cep) {
    if (spinner) spinner.classList.add('active');
    try {
      const res = await fetch(`https://viacep.com.br/ws/${cep}/json/`);
      const data = await res.json();
      if (!data.erro) {
        document.getElementById('rua').value = data.logradouro || '';
        document.getElementById('bairro').value = data.bairro || '';
        document.getElementById('cidade').value = data.localidade || '';
        document.getElementById('estado').value = data.uf || '';
      } else {
        alert('CEP não encontrado.');
      }
    } catch (err) {
      console.error('Erro na busca do CEP', err);
    } finally {
      if (spinner) spinner.classList.remove('active');
    }
  }

  const telInput = document.getElementById('telefone');
  if (telInput) {
    telInput.addEventListener('input', (e) => {
      let v = e.target.value.replace(/\D/g, '');
      v = v.replace(/^(\d{2})(\d)/g, '($1) $2');
      v = v.replace(/(\d{5})(\d)/, '$1-$2');
      e.target.value = v;
    });
  }

  /* 6. FOOTER (Ano e Topo) */
  const yearSpan = document.getElementById('year');
  if (yearSpan) yearSpan.textContent = new Date().getFullYear();
  
  const backToTop = document.getElementById('backToTop');
  if (backToTop) {
    window.addEventListener('scroll', () => {
      if (window.scrollY > 400) {
        backToTop.classList.add('show');
      } else {
        backToTop.classList.remove('show');
      }
    });
    backToTop.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));
  }

});
    /* 7. ENVIO DO FORMULÁRIO */
  const form = document.getElementById('volunteerForm');
  const successMsg = document.getElementById('formSuccess');
  
  if (form && successMsg) {
    form.addEventListener('submit', (e) => {
      e.preventDefault(); 
      
      // 1. Alerta (o que você já viu e gostou)
      alert('✅ Cadastro realizado com sucesso!\n\nObrigado por se juntar ao EcoFavela! Em breve entraremos em contato.');
      
      // 2. Mostra a frase verde na tela
      successMsg.textContent = '✅ Cadastro realizado com sucesso! Obrigado por se juntar ao EcoFavela!';
      successMsg.classList.add('show');
      
      // 3. Limpa os campos
      form.reset();
      
      // 4. Esconde a frase verde depois de 6 segundos
      setTimeout(() => {
        successMsg.classList.remove('show');
      }, 6000);
    });
  }