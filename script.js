// Inicialização do Firebase
import { initializeApp } from "https://www.gstatic.com/firebasejs/9.21.0/firebase-app.js";
import { getFirestore, collection, doc, deleteDoc, updateDoc, getDoc, addDoc, getDocs, query,where } from "https://www.gstatic.com/firebasejs/9.21.0/firebase-firestore.js";

// Configuração do Firebase
const firebaseConfig = {
  apiKey: "AIzaSyAlQrh5lmZg0lbK6pB91kpuR35QOFeq3FE",
  authDomain: "acrqat.firebaseapp.com",
  projectId: "acrqat",
  storageBucket: "acrqat.firebasestorage.app",
  messagingSenderId: "727950527445",
  appId: "1:727950527445:web:bc8f87e3688f89f7af0b5c",
  measurementId: "G-K4T81M6ZHR"
};

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

async function listCommunities() {
  const querySnapshot = await getDocs(collection(db, "communities"));
  console.log("Comunitites: ", querySnapshot.docs); // Adicione esta linha para ver se os dados estão sendo carregados
  const communityList = document.getElementById("communityList");
  communityList.innerHTML = ""; // Limpa a lista antes de adicionar novas comunidades

  querySnapshot.forEach(async (doc) => {
    console.log("Comunitie:", doc.data()); // Verifique os dados de cada comunidade
    const communityId = doc.id;
    const communityName = doc.data().name;
    const communityStatus = doc.data().status || "não atendida";

    const peopleCount = await getPeopleCountInCommunity(communityId);

    const listItem = document.createElement("li");
    listItem.classList.add("list-group-item", "d-flex", "justify-content-between", "align-items-center");

    const communityText = document.createElement("span");
    communityText.classList.add("text-capitalize");
    communityText.textContent = communityName;

    const communityBadge = document.createElement("span");
    communityBadge.classList.add("badge", "bg-orange");
    communityBadge.textContent = peopleCount;
    communityBadge.classList.add("badge-pill", "badge-primary");

    const editButton = document.createElement("button");
    editButton.classList.add("btn", "btn-edit", "ms-2");

    const editIcon = document.createElement("img");
    editIcon.src = "editar.png";
    editIcon.alt = "Editar";
    editIcon.style.width = "25px";
    editIcon.style.height = "25px";
    editButton.appendChild(editIcon);

    editButton.addEventListener("click", (e) => {
      e.stopPropagation();
      editCommunity(communityId, communityName);
    });

    const deleteButton = document.createElement("button");
    deleteButton.classList.add("btn", "btn-delete", "ms-2");

    const deleteIcon = document.createElement("img");
    deleteIcon.src = "excluir.png";
    deleteIcon.alt = "Excluir";
    deleteIcon.style.width = "25px";
    deleteIcon.style.height = "25px";
    deleteButton.appendChild(deleteIcon);

    deleteButton.addEventListener("click", (e) => {
      e.stopPropagation();
      deleteCommunity(communityId);
    });

    const checkboxContainer = document.createElement("div");
    checkboxContainer.classList.add("d-flex", "align-items-center");
    checkboxContainer.style.paddingLeft = "10px";

    const checkbox = document.createElement("input");
    checkbox.type = "checkbox";
    checkbox.classList.add("form-check-input");
    checkbox.id = `checkbox-${communityId}`;
    checkbox.style.width = "25px";
    checkbox.style.height = "25px";

    checkbox.checked = communityStatus === "atendida";

    const label = document.createElement("label");
    label.setAttribute("for", `checkbox-${communityId}`);
    label.classList.add("ms-2");

    checkboxContainer.appendChild(checkbox);
    checkboxContainer.appendChild(label);

    const statusText = document.createElement("span");
    statusText.classList.add("ms-2", "community-status");
    statusText.textContent = communityStatus === "atendida" ? "Atendida" : "Não atendida";
    statusText.style.color = communityStatus === "atendida" ? "green" : "red";

    checkbox.addEventListener("change", async (e) => {
      e.stopPropagation();
      const newStatus = checkbox.checked ? "atendida" : "não atendida";
      await updateDoc(doc.ref, { status: newStatus });
      statusText.textContent = newStatus === "atendida" ? "Atendida" : "Não atendida";
      statusText.style.color = newStatus === "atendida" ? "green" : "red";
    });

    listItem.addEventListener("click", (e) => {
      if (e.target.tagName !== "INPUT") {
        onCommunityClick(communityId, communityName);
      }
    });

    listItem.appendChild(communityText);
    listItem.appendChild(communityBadge);
    listItem.appendChild(editButton);
    listItem.appendChild(deleteButton);
    listItem.appendChild(checkboxContainer);
    listItem.appendChild(statusText);

    communityList.appendChild(listItem);
  });
}

// Função para editar a comunidade
function editCommunity(communityId, communityName) {
  const newCommunityName = prompt("Digite o novo nome da comunidade:", communityName);
  if (newCommunityName) {
    const communityRef = doc(db,"communities", communityId);
    updateDoc(communityRef, { name: newCommunityName })
      .then(() => {
        console.log("Comunidade atualizada!");
        listCommunities(); // Atualiza a lista de comunidades
      })
      .catch((e) => {
        console.error("Erro ao atualizar comunidade: ", e);
      });
  }
}

// Função para excluir a comunidade
function deleteCommunity(communityId) {
  if (confirm("Tem certeza que deseja excluir esta comunidade?")) {
    const communityRef = doc(db,"communities", communityId);
    deleteDoc(communityRef)
      .then(() => {
        console.log("Comunidade excluída!");
        listCommunities(); // Atualiza a lista de comunidades
      })
      .catch((e) => {
        console.error("Erro ao excluir comunidade: ", e);
      });
  }
}

// Função para contar o número de pessoas em uma comunidade
async function getPeopleCountInCommunity(communityId) {
  const peopleSnapshot = await getDocs(collection(db,"communities", communityId, "people"));
  return peopleSnapshot.size; // Retorna o número de documentos na subcoleção "people"
}

// Chama a função listCommunities quando a página for carregada
window.onload = function() {
  listCommunities(); // Carrega a lista de comunidades
};

const btnAddCommunity = document.getElementById("btnAddCommunity");

btnAddCommunity.addEventListener("click", addCommunity);


// Função para adicionar uma nova comunidade
async function addCommunity() {
  const communityName = prompt("Digite o nome da nova comunidade:");

  // Verifica se o nome da comunidade foi preenchido
  if (!communityName) {
    alert("O nome da comunidade é obrigatório.");
    return;
  }

  // Verifica se a comunidade já existe
  const communitiesRef = collection(db,"communities");
  const q = query(communitiesRef, where("name", "==", communityName));
  const querySnapshot = await getDocs(q);

  if (!querySnapshot.empty) {
    alert("Essa comunidade já está registrada na região.");
    return;
  }

  try {
    // Adiciona a comunidade se passar nas validações
    await addDoc(communitiesRef, {
      name: communityName,
    });
    console.log("Comunidade adicionada!");
    listCommunities(); // Atualiza a lista de comunidades
  } catch (e) {
    console.error("Erro ao adicionar comunidade: ", e);
  }
}

async function addPerson(communityId) {
  const personName = prompt("Digite o nome da pessoa:");
  
  if (!personName) {
    alert("O nome é obrigatório! Por favor, preencha o nome para continuar.");
    return; // Se o nome estiver vazio, interrompe a função
  }

  let personRG = prompt("Digite o RG da pessoa:");
  let personCPF = prompt("Digite o CPF da pessoa:");
  
  if (!personRG || !personCPF) {
    alert("O RG e CPF são obrigatórios! Por favor, preencha ambos para continuar.");
    return; // Se o RG ou CPF estiverem vazios, interrompe a função
  }

  // Solicita os outros campos
  const birthDate = prompt("Digite a data de nascimento (dd/mm/aaaa):");
  const age = prompt("Digite a idade:");
  const gender = prompt("Digite o sexo (M/F):");
  const nis = prompt("Digite o número do NIS:");
  const profession = prompt("Digite a profissão (se houver):");

  try {
    // Adiciona a pessoa ao banco de dados
    await addDoc(collection(db, "communities", communityId, "people"), {
      name: personName,
      rg: personRG,
      cpf: personCPF,
      birthDate: birthDate,
      age: age,
      gender: gender,
      nis: nis,
      profession: profession
    });
    console.log("Pessoa adicionada!");
    listPeople(communityId); // Atualiza a lista de pessoas
  } catch (e) {
    console.error("Erro ao adicionar pessoa: ", e);
  }
}

async function deletePerson(personId, communityId, personName) {
  const confirmDelete = confirm(`Tem certeza que deseja excluir "${personName}"?`);

  if (!confirmDelete) return;

  try {
    // Garantindo que os IDs existem
    if (!personId || !communityId) {
      console.error("Erro: IDs inválidos", { personId, communityId });
      alert("Erro: Não foi possível excluir. IDs inválidos.");
      return;
    }

    // Criando a referência do documento no Firestore
    const personRef = doc(db, "communities", communityId, "people", personId);

    // Excluindo do Firestore
    await deleteDoc(personRef);

    alert("Pessoa excluída com sucesso!");
    listPeople(communityId); // Atualiza a lista de pessoas
  } catch (error) {
    console.error("Erro ao excluir pessoa:", error);
    alert("Erro ao excluir. Verifique sua conexão ou permissões no Firestore.");
  }
}



// Modificando a função listPeople para adicionar botões de edição para os novos campos
async function listPeople(communityId) {
  const querySnapshot = await getDocs(collection(db, "communities", communityId, "people"));
  const peopleList = document.getElementById("peopleList");
  peopleList.innerHTML = ""; // Limpa a lista de pessoas

  // Converte os documentos para um array e ordena pelo nome
  const peopleArray = querySnapshot.docs.map((doc) => ({
    id: doc.id,
    ...doc.data()
  })).sort((a, b) => a.name.localeCompare(b.name)); // Ordena os nomes em ordem alfabética

  // Itera sobre a lista ordenada para exibir os dados com numeração
  peopleArray.forEach((personData, index) => {
    const personId = personData.id;

    // Cria a linha da tabela para cada pessoa
    const row = document.createElement("tr");

    // Número da pessoa (começa em 1)
    const numberCell = document.createElement("td");
    numberCell.textContent = index + 1; // Index começa em 0, por isso somamos 1
    row.appendChild(numberCell);

    // Nome da pessoa
    const nameCell = document.createElement("td");
    const nameContainer = document.createElement("div");
    nameContainer.classList.add("d-flex", "justify-content-between", "align-items-center", "w-100");

    const nameText = document.createElement("span");
    nameText.textContent = personData.name;
    nameContainer.appendChild(nameText);

    const nameActions = document.createElement("div");
    nameActions.classList.add("d-flex", "justify-content-end", "align-items-center");

    const editNameButton = document.createElement("button");
    editNameButton.classList.add("btn", "btn-edit", "ms-2");
    const editNameIcon = document.createElement("img");
    editNameIcon.src = "editar.png";
    editNameIcon.alt = "Editar Nome";
    editNameIcon.style.width = "20px";
    editNameIcon.style.height = "20px";
    editNameButton.appendChild(editNameIcon);
    editNameButton.addEventListener("click", (e) => {
      e.stopPropagation();
      editPersonName(personId, communityId, personData.name);
    });

    const deleteNameButton = document.createElement("button");
    deleteNameButton.classList.add("btn", "btn-delete", "ms-2");
    const deleteNameIcon = document.createElement("img");
    deleteNameIcon.src = "excluir.png";
    deleteNameIcon.alt = "Excluir Nome";
    deleteNameIcon.style.width = "20px";
    deleteNameIcon.style.height = "20px";
    deleteNameButton.appendChild(deleteNameIcon);
    deleteNameButton.addEventListener("click", (e) => {
      e.stopPropagation();
      deletePerson(personId, communityId, personData.name);
    });

    nameActions.appendChild(editNameButton);
    nameActions.appendChild(deleteNameButton);

    nameContainer.appendChild(nameActions);
    nameCell.appendChild(nameContainer);
    row.appendChild(nameCell);

    // Campos de dados com botões de editar (para os novos campos)
    const fields = [
      //{ label: "Nome", value: personData.name, fieldName: "name" },
      { label: "RG", value: personData.rg, fieldName: "rg" },
      { label: "CPF", value: personData.cpf, fieldName: "cpf" },
      { label: "Data de Nascimento", value: personData.birthDate, fieldName: "birthDate" },
      { label: "Idade", value: personData.age, fieldName: "age" },
      { label: "Sexo", value: personData.gender, fieldName: "gender" },
      { label: "NIS", value: personData.nis, fieldName: "nis" },
      { label: "Profissão", value: personData.profession || "N/A", fieldName: "profession" },
    ];

    console.log({
      name: personData.name,
      rg: personData.rg,
      cpf: personData.cpf,
      birthDate: personData.birthDate,
      age: personData.age,
      gender: personData.gender,
      nis: personData.nis,
      profession: personData.profession || "N/A"
    });
    
    

    fields.forEach(field => {
      const cell = document.createElement("td");
    
      const fieldContainer = document.createElement("div");
      fieldContainer.classList.add("d-flex", "justify-content-between", "align-items-center", "w-100");
    
      const fieldText = document.createElement("span");
      fieldText.textContent = field.value;
      fieldContainer.appendChild(fieldText);
    
      const fieldActions = document.createElement("div");
      fieldActions.classList.add("d-flex", "justify-content-end", "align-items-center");
    
      // Botão de editar
      const editButton = document.createElement("button");
      editButton.classList.add("btn", "btn-edit", "ms-2");
      const editIcon = document.createElement("img");
      editIcon.src = "editar.png";
      editIcon.alt = `Editar ${field.label}`;
      editIcon.style.width = "20px";
      editIcon.style.height = "20px";
      editButton.appendChild(editIcon);
      editButton.addEventListener("click", (e) => {
        e.stopPropagation();
        editField(personId, communityId, field.fieldName, field.value);
      });
    
      fieldActions.appendChild(editButton);
      fieldContainer.appendChild(fieldActions);
      cell.appendChild(fieldContainer);
      row.appendChild(cell);
    });
    
    // Adiciona a linha à tabela
    peopleList.appendChild(row);
  });
}


// Função para editar o nome
function editPersonName(personId, communityId,currentName) {
  const newName = prompt("Digite o novo nome da pessoa:", currentName);
  if (newName && newName !== currentName) {
    const personRef = doc(db,"communities", communityId, "people", personId);
    updateDoc(personRef, { name: newName })
      .then(() => {
        console.log("Nome atualizado!");
        listPeople(communityId); // Atualiza a lista de pessoas
      })
      .catch((e) => {
        console.error("Erro ao atualizar nome: ", e);
      });
  }
}

// Função para quando uma comunidade for clicada
async function onCommunityClick(communityId, communityName) {
  document.getElementById("communities").style.display = "none";
  document.getElementById("people").style.display = "block";

  // Atualiza o nome da comunidade na interface
  document.getElementById("selectedCommunity").textContent = communityName;

  await listPeople(communityId); // Aguarda a lista de pessoas ser carregada

  document.getElementById("btnAddPerson").addEventListener("click", () => {
    addPerson(communityId); // Passa o regionId
  });

  // Função para filtrar pelo nome da pesssoa
document.getElementById("searchInput").addEventListener("input", function () {
  let filter = this.value.toLowerCase();
  let rows = document.querySelectorAll("#peopleList tr");

  rows.forEach(row => {
    let nameCell = row.querySelector("td:nth-child(2)"); // Segunda coluna (Nome)
    if (nameCell) {
      let name = nameCell.textContent.toLowerCase();
      row.style.display = name.includes(filter) ? "" : "none"; // Mostra ou oculta a linha
    }
  });
});
  
  document.getElementById("backToCommunities").addEventListener("click", () => {
    document.getElementById("communities").style.display = "block";
    document.getElementById("people").style.display = "none";
  });
}


async function editField(personId, communityId, fieldName, fieldValue) {
  const newValue = prompt(`Editar ${fieldName}:`, fieldValue);

  if (newValue !== null && newValue !== fieldValue && newValue.trim() !== "") {
    try {
      // Cria a referência para o documento de pessoa
      const personRef = doc(db, "communities", communityId, "people", personId);
      
      // Atualiza o campo no Firestore
      await updateDoc(personRef, {
        [fieldName]: newValue
      });

      alert(`${fieldName} atualizado com sucesso!`);
      listPeople(communityId); // Recarrega a lista de pessoas para refletir a mudança
    } catch (e) {
      console.error("Erro ao atualizar campo: ", e);
      alert("Erro ao atualizar campo. Tente novamente.");
    }
  } else {
    alert("Nenhuma alteração feita ou valor inválido.");
  }
}



