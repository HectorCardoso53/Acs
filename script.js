// ----------------------------
// IMPORT FIREBASE
// ----------------------------
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-app.js";
import {
    getFirestore, collection, addDoc, getDocs,
    doc, deleteDoc, updateDoc
} from "https://www.gstatic.com/firebasejs/10.7.1/firebase-firestore.js";

// ----------------------------
// CONFIG
// ----------------------------
const firebaseConfig = {
    apiKey: "AIzaSyAd5MyFrG2uEm1_-AGNJ_tnEEdOhn7ugq4",
    authDomain: "agente-de-saude-7034f.firebaseapp.com",
    projectId: "agente-de-saude-7034f",
    storageBucket: "agente-de-saude-7034f.firebasestorage.app",
    messagingSenderId: "272855176072",
    appId: "1:272855176072:web:7df6410f5d78fcd385a03d"
};

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

// ----------------------------
// ELEMENTOS DO HTML
// ----------------------------
const communityList = document.getElementById("communityList");
const familyList = document.getElementById("familyList");
const peopleList = document.getElementById("peopleList");

const btnAddCommunity = document.getElementById("btnAddCommunity");
const btnAddFamily = document.getElementById("btnAddFamily");
const btnAddPerson = document.getElementById("btnAddPerson");

const selectedStreet = document.getElementById("selectedStreet");
const selectedFamilyName = document.getElementById("selectedFamilyName");

const sectionCommunities = document.getElementById("communities");
const sectionFamilies = document.getElementById("families");
const sectionPeople = document.getElementById("people");

let currentStreetId = null;
let currentStreetName = null;
let currentResponsavelId = null;

// ----------------------------
// 1) CARREGAR TODAS AS RUAS
// ----------------------------
async function carregarRuas() {
    communityList.innerHTML = "";

    const snap = await getDocs(collection(db, "areas"));

    snap.forEach(docItem => {
        const ruaId = docItem.id;
        const nomeRua = docItem.data().rua;

        const li = document.createElement("li");
        li.classList.add("list-group-item", "d-flex", "justify-content-between", "align-items-center");
        li.style.cursor = "pointer";

        li.innerHTML = `
            <span>${nomeRua}</span>
            <div>
                <button class="btn btn-warning btn-sm me-2 btn-editar-rua">
                    <i class="bi bi-pencil"></i>
                </button>
                <button class="btn btn-danger btn-sm btn-excluir-rua">
                    <i class="bi bi-trash"></i>
                </button>
            </div>
        `;

        // 🟡 Botão Editar Rua
        li.querySelector(".btn-editar-rua").addEventListener("click", (e) => {
            e.stopPropagation();
            editarRua(ruaId, nomeRua);
        });

        // 🔴 Botão Excluir Rua
        li.querySelector(".btn-excluir-rua").addEventListener("click", (e) => {
            e.stopPropagation();
            excluirRua(ruaId);
        });

        // 👉 Clicar na rua abre responsáveis
        li.addEventListener("click", () => {
            currentStreetId = ruaId;
            currentStreetName = nomeRua;
            selectedStreet.textContent = nomeRua;
            abrirResponsaveis();
            carregarResponsaveis();
        });

        communityList.appendChild(li);
    });
}
carregarRuas();

// ----------------------------
// EDITAR RUA
// ----------------------------
async function editarRua(id, nomeAtual) {
    const novoNome = prompt("Digite o novo nome da rua:", nomeAtual);
    if (!novoNome || novoNome === nomeAtual) return;

    await updateDoc(doc(db, "areas", id), { rua: novoNome });

    carregarRuas();
}

// ----------------------------
// 2) ADICIONAR RUA
// ----------------------------
btnAddCommunity.addEventListener("click", async () => {
    const nome = prompt("Digite o nome da rua:");
    if (!nome) return;

    await addDoc(collection(db, "areas"), { rua: nome });

    carregarRuas();
});

// ----------------------------
// 3) EXCLUIR RUA
// ----------------------------
async function excluirRua(id) {
    if (!confirm("Excluir esta rua?")) return;
    await deleteDoc(doc(db, "areas", id));
    carregarRuas();
}

// ----------------------------
// 4) CARREGAR RESPONSÁVEIS
// ----------------------------
// ----------------------------
// 4) CARREGAR RESPONSÁVEIS (agora com EDITAR + EXCLUIR)
// ----------------------------
async function carregarResponsaveis() {
    familyList.innerHTML = "";
    peopleList.innerHTML = "";

    console.log("📌 Carregando responsáveis da rua:", currentStreetId);

    const snap = await getDocs(collection(db, `areas/${currentStreetId}/responsaveis`));

    snap.forEach(item => {
        const respId = item.id;
        const nome = item.data().nome;

        const li = document.createElement("li");
        li.classList.add("list-group-item", "d-flex", "justify-content-between", "align-items-center");
        li.style.cursor = "pointer";

        li.innerHTML = `
            <span>${nome}</span>
            <div>
                <button class="btn btn-warning btn-sm me-2 btn-editar">
                    <i class="bi bi-pencil"></i>
                </button>
                <button class="btn btn-danger btn-sm btn-excluir">
                    <i class="bi bi-trash"></i>
                </button>
            </div>
        `;

        // 👉 Clicar no item abre a família
        li.addEventListener("click", () => {
            currentResponsavelId = respId;
            selectedFamilyName.textContent = nome;
            abrirPessoas();
            carregarFamilia();
        });

        // 🟡 BOTÃO EDITAR
        li.querySelector(".btn-editar").addEventListener("click", (e) => {
            e.stopPropagation();
            editarResponsavel(respId, nome);
        });

        // 🔴 BOTÃO EXCLUIR
        li.querySelector(".btn-excluir").addEventListener("click", (e) => {
            e.stopPropagation();
            excluirResponsavel(respId);
        });

        familyList.appendChild(li);
    });
}


// ----------------------------
// 5) ADICIONAR RESPONSÁVEL
// ----------------------------
btnAddFamily.addEventListener("click", async () => {
    const nome = prompt("Nome do responsável:");
    if (!nome) return;

    await addDoc(collection(db, `areas/${currentStreetId}/responsaveis`), {
        nome
    });

    carregarResponsaveis();
});

// ----------------------------
// EDITAR RESPONSÁVEL
// ----------------------------
async function editarResponsavel(id, nomeAtual) {
    const novoNome = prompt("Editar nome do responsável:", nomeAtual);
    if (!novoNome) return;

    await updateDoc(doc(db, `areas/${currentStreetId}/responsaveis/${id}`), {
        nome: novoNome
    });

    carregarResponsaveis();
}


// ----------------------------
// 6) EXCLUIR RESPONSÁVEL
// ----------------------------
async function excluirResponsavel(id) {
    if (!confirm("Excluir este responsável?")) return;
    await deleteDoc(doc(db, `areas/${currentStreetId}/responsaveis/${id}`));
    carregarResponsaveis();
}

// ----------------------------
// 7) CARREGAR PESSOAS (APENAS Nome, CPF e CNS)
// ----------------------------
async function carregarFamilia() {
    peopleList.innerHTML = "";

    const snap = await getDocs(collection(
        db,
        `areas/${currentStreetId}/responsaveis/${currentResponsavelId}/familia`
    ));

    snap.forEach(item => {
        const pessoa = item.data();
        const pessoaId = item.id;

        const tr = document.createElement("tr");
        tr.innerHTML = `
            <td>${pessoa.nome || ""}</td>
            <td>${pessoa.cpf || ""}</td>
            <td>${pessoa.cns || ""}</td>

            <td class="text-end">
                <button class="btn btn-warning btn-sm me-2 btn-editar">
                    <i class="bi bi-pencil"></i>
                </button>
                <button class="btn btn-danger btn-sm btn-excluir">
                    <i class="bi bi-trash"></i>
                </button>
            </td>
        `;

        // 🟡 EDITAR
        tr.querySelector(".btn-editar").addEventListener("click", () => {
            editarPessoa(pessoaId, pessoa);
        });

        // 🔴 EXCLUIR
        tr.querySelector(".btn-excluir").addEventListener("click", () => {
            excluirPessoa(pessoaId);
        });

        peopleList.appendChild(tr);
    });
}


// ----------------------------
// 8) ADICIONAR PESSOA (Nome, CPF, CNS)
// ----------------------------
btnAddPerson.addEventListener("click", async () => {
    const nome = prompt("Nome da pessoa:");
    if (!nome) return;

    const cpf = prompt("CPF da pessoa:");
    const cns = prompt("CNS da pessoa:");

    await addDoc(collection(
        db,
        `areas/${currentStreetId}/responsaveis/${currentResponsavelId}/familia`
    ), {
        nome,
        cpf,
        cns
    });

    carregarFamilia();
});


// ----------------------------
// EDITAR PESSOA
// ----------------------------
async function editarPessoa(id, pessoaAtual) {
    const nome = prompt("Editar nome:", pessoaAtual.nome);
    if (!nome) return;

    const cpf = prompt("Editar CPF:", pessoaAtual.cpf || "");
    const cns = prompt("Editar CNS:", pessoaAtual.cns || "");

    await updateDoc(doc(
        db,
        `areas/${currentStreetId}/responsaveis/${currentResponsavelId}/familia/${id}`
    ), {
        nome,
        cpf,
        cns
    });

    carregarFamilia();
}

// ----------------------------
// 9) EXCLUIR PESSOA
// ----------------------------
async function excluirPessoa(id) {
    if (!confirm("Excluir?")) return;

    await deleteDoc(doc(
        db,
        `areas/${currentStreetId}/responsaveis/${currentResponsavelId}/familia/${id}`
    ));

    carregarFamilia();
}

// ----------------------------
// CONTROLE DE TELAS
// ----------------------------
function abrirResponsaveis() {
    sectionCommunities.style.display = "none";
    sectionFamilies.style.display = "block";
    sectionPeople.style.display = "none";
}

function abrirPessoas() {
    sectionCommunities.style.display = "none";
    sectionFamilies.style.display = "none";
    sectionPeople.style.display = "block";
}

document.getElementById("backToCommunities").addEventListener("click", () => {
    sectionCommunities.style.display = "block";
    sectionFamilies.style.display = "none";
});

document.getElementById("backToFamilies").addEventListener("click", () => {
    sectionFamilies.style.display = "block";
    sectionPeople.style.display = "none";
});
