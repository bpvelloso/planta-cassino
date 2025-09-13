const canvas = document.getElementById("planta");
    const ctx = canvas.getContext("2d");
    const scaleInput = document.getElementById("scale");
    const scaleValue = document.getElementById("scaleValue");
    const jsonData = document.getElementById("jsonData");

    const frente = 5;  // metros de frente
    const fundo = 30;  // metros de fundo

    const moveis = [
      { nome: "Sofá", largura: 2, profundidade: 1, cor: "#999" },
      { nome: "Mesa de jantar", largura: 2, profundidade: 1.5, cor: "#888" },
      { nome: "Geladeira", largura: 0.8, profundidade: 0.7, cor: "#777" },
      { nome: "Fogão", largura: 0.6, profundidade: 0.6, cor: "#666" },
      { nome: "Cama casal", largura: 1.4, profundidade: 2, cor: "#999" },
      { nome: "Armário", largura: 1.5, profundidade: 0.6, cor: "#888" },
      { nome: "Mesa cabeceira", largura: 0.5, profundidade: 0.5, cor: "#777" }
    ];

    let objetos = [];

    const img = new Image();
    img.src = "fundo.png"; 
    img.onload = () => {
      inicializarMoveis();
      desenhar();
    };

    function inicializarMoveis() {
      objetos = moveis.map(m => {
        const x_m = Math.random() * (frente - m.largura);
        const y_m = Math.random() * (fundo - m.profundidade);
        return { ...m, x_m, y_m, rotacao: 0 };
      });
      atualizarJSON();
    }

    function adicionarMovel() {
      const descricao = document.getElementById("descricao").value || "Móvel";
      const largura = parseFloat(document.getElementById("largura").value);
      const profundidade = parseFloat(document.getElementById("profundidade").value);

      if (largura > 0 && profundidade > 0) {
        const novo = {
          nome: descricao,
          largura,
          profundidade,
          cor: "#aaa",
          x_m: Math.random() * (frente - largura),
          y_m: Math.random() * (fundo - profundidade),
          rotacao: 0
        };
        objetos.push(novo);
        desenhar();
        atualizarJSON();
      }
    }

    function atualizarJSON() {
      const dados = objetos.map(o => ({
        nome: o.nome,
        largura: o.largura,
        profundidade: o.profundidade,
        x_m: parseFloat(o.x_m.toFixed(2)),
        y_m: parseFloat(o.y_m.toFixed(2)),
        orientacao: o.rotacao
      }));
      jsonData.value = JSON.stringify(dados, null, 2);
    }

    function desenhar() {
      const escala = parseInt(scaleInput.value) || 30;
      scaleValue.textContent = escala;

      canvas.width = frente * escala + 200;
      canvas.height = fundo * escala + 200;

      ctx.clearRect(0, 0, canvas.width, canvas.height);

      const terrenoX = (canvas.width - frente * escala) / 2;
      const terrenoY = (canvas.height - fundo * escala) / 2;

      // terreno
      ctx.fillStyle = "#a3d5a3";
      ctx.fillRect(terrenoX, terrenoY, frente * escala, fundo * escala);
      ctx.strokeStyle = "#333";
      ctx.lineWidth = 2;
      ctx.strokeRect(terrenoX, terrenoY, frente * escala, fundo * escala);

      // fundo
      const larguraDesejada = frente * escala;
      const proporcao = img.height / img.width;
      const alturaDesejada = larguraDesejada * proporcao;
      const imgX = terrenoX;
      const imgY = terrenoY + (fundo * escala - alturaDesejada) / 2;
      ctx.drawImage(img, imgX, imgY, larguraDesejada, alturaDesejada);

      // móveis
      objetos.forEach(o => {
        let larguraPx, profundidadePx;

        if (o.rotacao === 0) {
          larguraPx = o.largura * escala;
          profundidadePx = o.profundidade * escala;
        } else {
          larguraPx = o.profundidade * escala;
          profundidadePx = o.largura * escala;
        }

        const xPx = terrenoX + o.x_m * escala;
        const yPx = terrenoY + o.y_m * escala;

        o.xPx = xPx;
        o.yPx = yPx;
        o.larguraPx = larguraPx;
        o.profundidadePx = profundidadePx;

        ctx.fillStyle = o.cor;
        ctx.fillRect(xPx, yPx, larguraPx, profundidadePx);
        ctx.strokeStyle = "#000";
        ctx.strokeRect(xPx, yPx, larguraPx, profundidadePx);

        ctx.fillStyle = "#000";
        ctx.font = "12px Arial";
        ctx.fillText(o.nome, xPx + 3, yPx + 15);
      });

      // medidas
      ctx.fillStyle = "#000";
      ctx.font = "14px Arial";
      ctx.fillText(`${frente}m`, terrenoX + (frente * escala) / 2 - 10, terrenoY - 5);
      ctx.save();
      ctx.translate(terrenoX - 25, terrenoY + (fundo * escala) / 2);
      ctx.rotate(-Math.PI / 2);
      ctx.fillText(`${fundo}m`, 0, 0);
      ctx.restore();

      atualizarJSON();
    }

    // arrastar móveis
    let arrastandoObjeto = null;
    let offsetX_m, offsetY_m;

    canvas.addEventListener("mousedown", e => {
      const mouseX = e.offsetX;
      const mouseY = e.offsetY;

      objetos.forEach(o => {
        if (
          mouseX > o.xPx &&
          mouseX < o.xPx + o.larguraPx &&
          mouseY > o.yPx &&
          mouseY < o.yPx + o.profundidadePx
        ) {
          arrastandoObjeto = o;
          const escala = parseInt(scaleInput.value);
          offsetX_m = (mouseX - o.xPx) / escala;
          offsetY_m = (mouseY - o.yPx) / escala;
        }
      });
    });

    canvas.addEventListener("mousemove", e => {
      if (arrastandoObjeto) {
        const escala = parseInt(scaleInput.value);
        const terrenoX = (canvas.width - frente * escala) / 2;
        const terrenoY = (canvas.height - fundo * escala) / 2;

        const mouseX_m = (e.offsetX - terrenoX) / escala;
        const mouseY_m = (e.offsetY - terrenoY) / escala;

        arrastandoObjeto.x_m = mouseX_m - offsetX_m;
        arrastandoObjeto.y_m = mouseY_m - offsetY_m;

        const largura = arrastandoObjeto.rotacao === 0 ? arrastandoObjeto.largura : arrastandoObjeto.profundidade;
        const profundidade = arrastandoObjeto.rotacao === 0 ? arrastandoObjeto.profundidade : arrastandoObjeto.largura;

        arrastandoObjeto.x_m = Math.max(0, Math.min(frente - largura, arrastandoObjeto.x_m));
        arrastandoObjeto.y_m = Math.max(0, Math.min(fundo - profundidade, arrastandoObjeto.y_m));

        desenhar();
      }
    });

    canvas.addEventListener("mouseup", () => {
      arrastandoObjeto = null;
    });

    // rotação com duplo clique
    canvas.addEventListener("dblclick", e => {
      const mouseX = e.offsetX;
      const mouseY = e.offsetY;

      objetos.forEach(o => {
        if (
          mouseX > o.xPx &&
          mouseX < o.xPx + o.larguraPx &&
          mouseY > o.yPx &&
          mouseY < o.yPx + o.profundidadePx
        ) {
          o.rotacao = (o.rotacao + 90) % 180;
        }
      });

      desenhar();
    });

    scaleInput.addEventListener("input", desenhar);

    // salvar no localStorage
    function salvarLocal() {
      localStorage.setItem("moveisPlanta", jsonData.value);
      alert("Estado salvo no LocalStorage!");
    }

    // carregar do localStorage
    function carregarLocal() {
  const dados = localStorage.getItem("moveisPlanta");
  if (dados) {
    try {
      const objetosSalvos = JSON.parse(dados);
      objetos = objetosSalvos.map(o => {
        const tom = 180 + Math.floor(Math.random() * 50); // tons de cinza claro
        return {
          nome: o.nome,
          largura: o.largura,
          profundidade: o.profundidade,
          x_m: o.x_m,
          y_m: o.y_m,
          rotacao: o.orientacao || 0, // preserva a orientação salva
          cor: `rgb(${tom},${tom},${tom})`
        };
      });
      desenhar();
    } catch (e) {
      alert("Erro ao carregar JSON salvo!");
    }
    } else {
        alert("Nenhum estado salvo encontrado.");
    }
    }
    // Atualiza objetos a partir do conteúdo do textarea
jsonData.addEventListener("input", () => {
  try {
    const dados = JSON.parse(jsonData.value);
    objetos = dados.map(o => {
      const tom = 180 + Math.floor(Math.random() * 50); // aplica cor em tons de cinza claro
      return {
        nome: o.nome,
        largura: o.largura,
        profundidade: o.profundidade,
        x_m: o.x_m,
        y_m: o.y_m,
        rotacao: o.orientacao || 0,  // mantém a orientação
        cor: `rgb(${tom},${tom},${tom})`
      };
    });
    desenhar();
  } catch (e) {
    // caso o JSON seja inválido, não faz nada
  }
});

