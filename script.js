javascript
/* ==========================================================
   MARINHODU.CORTE
   SCRIPT PRINCIPAL
   ========================================================== */


/* ==========================================================
   CONFIGURAÇÃO DA BARBEARIA
   ========================================================== */

const CONFIG = {
  whatsapp: "+55 81 9246-5685",
  instagram: "marinhodu.corte",
  address: "Rua Frei Casimiro, 425",
  mapsQuery: "Rua Frei Casimiro, 425, Santo Amaro, Recife - PE"
};

const whatsappNumber = CONFIG.whatsapp.replace(/\D/g, "");

function whatsappUrl(message = "Olá! Gostaria de saber mais sobre os serviços da Marinhodu.corte.") {
  return `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(message)}`;
}


/* ==========================================================
   LINKS DO WHATSAPP
   ========================================================== */

document.querySelectorAll("[data-whatsapp]").forEach(link => {
  link.href = whatsappUrl();
});


/* ==========================================================
   LINKS DO INSTAGRAM
   ========================================================== */

document.querySelectorAll("[data-instagram]").forEach(link => {
  const instagram = CONFIG.instagram.replace(/^@/, "");
  link.href = `https://www.instagram.com/${instagram}/`;
});


/* ==========================================================
   GOOGLE MAPS
   ========================================================== */

document.querySelectorAll("[data-maps]").forEach(link => {
  const endereco = CONFIG.mapsQuery || CONFIG.address;

  link.href = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(endereco)}`;
});


/* ==========================================================
   AVALIAÇÃO PELO WHATSAPP
   ========================================================== */

document.querySelectorAll("[data-review]").forEach(link => {
  const mensagem =
    "Olá! Gostaria de avaliar meu atendimento na Marinhodu.corte.\n\n" +
    "Minha nota é: __/10.\n\n" +
    "Comentário: ";

  link.href = whatsappUrl(mensagem);
});


/* ==========================================================
   INFORMAÇÕES DA BARBEARIA
   ========================================================== */

const addressText = document.getElementById("addressText");
const yearElement = document.getElementById("year");

if (addressText) {
  addressText.textContent = CONFIG.address;
}

if (yearElement) {
  yearElement.textContent = new Date().getFullYear();
}


/* ==========================================================
   MENU PARA CELULAR
   ========================================================== */

const menuToggle = document.getElementById("menuToggle");
const mainNav = document.getElementById("mainNav");

if (menuToggle && mainNav) {
  menuToggle.addEventListener("click", () => {
    const isOpen = mainNav.classList.toggle("open");

    menuToggle.setAttribute("aria-expanded", String(isOpen));
    menuToggle.textContent = isOpen ? "×" : "☰";
  });

  mainNav.querySelectorAll("a").forEach(link => {
    link.addEventListener("click", () => {
      mainNav.classList.remove("open");
      menuToggle.setAttribute("aria-expanded", "false");
      menuToggle.textContent = "☰";
    });
  });
}


/* ==========================================================
   HORÁRIOS OFICIAIS DE FUNCIONAMENTO

   SEGUNDA: 13:30 às 20:00
   TERÇA: FECHADO
   QUARTA: 13:00 às 20:00
   QUINTA: 13:30 às 20:00
   SEXTA: 13:30 às 20:00
   SÁBADO: 10:30 às 20:00
   DOMINGO: 10:00 às 16:00

   AGENDAMENTOS DE 30 EM 30 MINUTOS
   ========================================================== */

const openingHours = {
  0: { open: "10:00", close: "16:00" },
  1: { open: "13:30", close: "20:00" },
  2: null,
  3: { open: "13:00", close: "20:00" },
  4: { open: "13:30", close: "20:00" },
  5: { open: "13:30", close: "20:00" },
  6: { open: "10:30", close: "20:00" }
};


/* ==========================================================
   ELEMENTOS DO AGENDAMENTO
   ========================================================== */

const dateInput = document.getElementById("bookingDate");
const timeSelect = document.getElementById("bookingTime");


/* ==========================================================
   DATA LOCAL
   ========================================================== */

function getLocalDate() {
  const now = new Date();

  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}


/* ==========================================================
   CONVERSÃO DE HORÁRIO EM MINUTOS
   ========================================================== */

function timeToMinutes(time) {
  const [hours, minutes] = time.split(":").map(Number);

  return hours * 60 + minutes;
}


/* ==========================================================
   ATUALIZAÇÃO DOS HORÁRIOS DISPONÍVEIS
   ========================================================== */

function updateTimes() {
  if (!dateInput || !timeSelect) return;

  const selectedDate = dateInput.value;

  timeSelect.innerHTML = "";

  if (!selectedDate) {
    timeSelect.innerHTML =
      '<option value="">Escolha uma data primeiro</option>';
    return;
  }

  const [year, month, day] = selectedDate.split("-").map(Number);

  const selectedDay = new Date(
    year,
    month - 1,
    day
  ).getDay();

  const schedule = openingHours[selectedDay];

  if (!schedule) {
    timeSelect.innerHTML =
      '<option value="">Fechado neste dia</option>';
    return;
  }

  const openMinutes = timeToMinutes(schedule.open);
  const closeMinutes = timeToMinutes(schedule.close);

  const now = new Date();
  const today = getLocalDate();

  const isToday = selectedDate === today;

  const currentMinutes =
    now.getHours() * 60 + now.getMinutes();

  const firstAvailableMinutes = isToday
    ? Math.max(openMinutes, currentMinutes + 1)
    : openMinutes;

  let availableCount = 0;

  timeSelect.innerHTML =
    '<option value="">Selecione o horário</option>';

  for (
    let minutes = openMinutes;
    minutes < closeMinutes;
    minutes += 30
  ) {
    if (minutes < firstAvailableMinutes) {
      continue;
    }

    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;

    const horario =
      `${String(hours).padStart(2, "0")}:` +
      `${String(mins).padStart(2, "0")}`;

    const option = document.createElement("option");

    option.value = horario;
    option.textContent = horario;

    timeSelect.appendChild(option);

    availableCount++;
  }

  if (availableCount === 0) {
    timeSelect.innerHTML =
      '<option value="">Não há horários disponíveis nesta data</option>';
  }
}


/* ==========================================================
   CONFIGURAÇÃO DO CAMPO DE DATA
   ========================================================== */

if (dateInput && timeSelect) {
  dateInput.min = getLocalDate();

  dateInput.addEventListener("change", updateTimes);

  updateTimes();
}


/* ==========================================================
   BOTÕES DOS SERVIÇOS
   ========================================================== */

document.querySelectorAll("[data-service]").forEach(button => {
  button.addEventListener("click", event => {
    event.preventDefault();

    const service = button.dataset.service.trim();

    const serviceSelect =
      document.getElementById("serviceSelect");

    const bookingSection =
      document.getElementById("agendar");

    const nameInput =
      document.getElementById("clientName");

    if (serviceSelect) {
      const option = [...serviceSelect.options].find(item =>
        item.textContent.trim().toLowerCase().startsWith(
          service.toLowerCase()
        )
      );

      if (option) {
        serviceSelect.value = option.value;

        serviceSelect.dispatchEvent(
          new Event("change", { bubbles: true })
        );
      } else {
        console.error("Serviço não encontrado:", service);
      }
    }

    if (bookingSection) {
      bookingSection.scrollIntoView({
        behavior: "smooth",
        block: "start"
      });
    }

    if (nameInput) {
      setTimeout(() => {
        nameInput.focus({ preventScroll: true });
      }, 600);
    }
  });
});


/* ==========================================================
   ENVIO DO AGENDAMENTO PELO WHATSAPP
   ========================================================== */

const bookingForm = document.getElementById("bookingForm");

if (bookingForm) {
  bookingForm.addEventListener("submit", event => {
    event.preventDefault();

    const error = document.getElementById("formError");

    function showError(message) {
      if (error) {
        error.textContent = message;
      }
    }

    if (error) {
      error.textContent = "";
    }

    if (!whatsappNumber || whatsappNumber.length < 12) {
      showError(
        "Confira o número do WhatsApp configurado no script.js."
      );
      return;
    }

    const data = new FormData(bookingForm);

    const name = data.get("name")?.toString().trim();
    const phone = data.get("phone")?.toString().trim();
    const service = data.get("service")?.toString().trim();
    const selectedDate = data.get("date")?.toString();
    const selectedTime = data.get("time")?.toString();
    const notes = data.get("notes")?.toString().trim();

    if (
      !name ||
      !phone ||
      !service ||
      !selectedDate ||
      !selectedTime
    ) {
      showError("Preencha todos os campos obrigatórios.");
      return;
    }

    /* Impede datas anteriores a hoje */

    if (selectedDate < getLocalDate()) {
      showError("Não é possível agendar em datas anteriores a hoje.");
      return;
    }

    /* Verifica o dia selecionado */

    const [year, month, day] = selectedDate.split("-").map(Number);

    const selectedDay = new Date(
      year,
      month - 1,
      day
    ).getDay();

    const schedule = openingHours[selectedDay];

    if (!schedule) {
      showError("A barbearia está fechada nesta data.");
      return;
    }

    /* Verifica se o horário está dentro do funcionamento */

    const selectedMinutes = timeToMinutes(selectedTime);

    const openMinutes = timeToMinutes(schedule.open);
    const closeMinutes = timeToMinutes(schedule.close);

    if (
      selectedMinutes < openMinutes ||
      selectedMinutes >= closeMinutes ||
      (selectedMinutes - openMinutes) % 30 !== 0
    ) {
      showError("Selecione um horário válido de funcionamento.");
      return;
    }

    /* Impede horários anteriores ao horário atual */

    if (selectedDate === getLocalDate()) {
      const now = new Date();

      const currentMinutes =
        now.getHours() * 60 + now.getMinutes();

      if (selectedMinutes <= currentMinutes) {
        showError("Esse horário já passou. Escolha outro horário.");
        updateTimes();
        return;
      }
    }

    /* Formata a data */

    const formattedDate =
      `${String(day).padStart(2, "0")}/` +
      `${String(month).padStart(2, "0")}/` +
      `${year}`;

    /* Monta a mensagem */

    const message = [
      "Olá! Gostaria de solicitar um agendamento no Marinhodu.corte.",
      "",
      `Nome: ${name}`,
      `Telefone: ${phone}`,
      `Serviço: ${service}`,
      `Data desejada: ${formattedDate}`,
      `Horário desejado: ${selectedTime}`,
      notes ? `Observação: ${notes}` : "",
      "",
      "Aguardo a confirmação da disponibilidade. Obrigado!"
    ].filter(Boolean).join("\n");

    /* Abre o WhatsApp */

    window.open(
      whatsappUrl(message),
      "_blank",
      "noopener"
    );
  });
}


/* ==========================================================
   FINALIZAÇÃO
   ========================================================== */

console.log("Marinhodu.corte: script carregado com sucesso!");
