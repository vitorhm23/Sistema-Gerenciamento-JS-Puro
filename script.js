let reuniao = []

if(localStorage.getItem('reuniao')){
    reuniao = JSON.parse(localStorage.getItem('reuniao'))
}

if(localStorage.getItem('tema') === 'escuro'){
    document.body.classList.add('escuro')
}else{
    document.body.classList.remove('escuro')
}

let paginaAtual = 1
let itensPorPagina = 5
let indice = null
modoEdicao = false
//Botoes
let inputTitulo = document.querySelector('#titulo')
let inputParticipantes = document.getElementById('participantes')
let inputResumo = document.getElementById('resumo')
let inputData = document.getElementById('data')
let btnCadastrar = document.getElementById('btnCadastrar')
let buscar = document.getElementById('busca')
let btnFechar = document.getElementById('btnFechar')
let btnListar = document.getElementById('btnListar')
let btnTema = document.getElementById('btnTema')
let btnProcurar = document.getElementById('procurar')

//Mostras
let res = document.getElementById('res')
let modal = document.getElementById('modal')
let modalConteudo = document.getElementById('modalConteudo')
let conteudoModal = document.getElementById('conteudoModal')
let ocultar = document.getElementById('ocultar')

function cadastro(event){
    event.preventDefault()

    let titulo = inputTitulo.value
    let participantes = inputParticipantes.value.split(',').map(p => p.trim())
    let resumo = inputResumo.value
    let data = inputData.value

    if(titulo == '' || participantes == '' || resumo == '' || data == ''){
        alert("Preencha todos os campos")
        return
    }
    if(new Date(data) > new Date() || new Date(data) < 1700){
        alert("Não aceitamos data futura")
    }else{
        reuniao.push({id: Date.now(), titulo, participantes, resumo, data })
        inputTitulo.value = ''
        inputParticipantes.value = ''
        inputResumo.value = ''
        inputData.value = ''
        salvarConteudo()
    }
}

btnCadastrar.addEventListener('click', function(event){
    event.preventDefault()
    if(modoEdicao){
        editar()
    }else{
        cadastro(event)
    }
})

function mostrarReuniao(){
    let inicio = (paginaAtual - 1) * itensPorPagina
    let fim = inicio + itensPorPagina
    let filtrado = reuniao.slice(inicio, fim)
    let tabela = `<table border="1">`
    tabela += `
        <tr>
            <th>Título da Reunião</th>
            <th>Participantes</th>
            <th>Resumo da Reunião</th>
            <th>Data da Reunião</th>
            <th></th>
            <th></th>
        </tr>`
    filtrado.forEach(u => {
        let dataFormatada = new Date(u.data).toLocaleDateString('pt-BR')
        tabela += `
            <tr>
                <td>${u.titulo}</td>
                <td>${u.participantes}</td>
                <td>${u.resumo.substring(0, 20)}
                    <button class="btnVerMais" data-id="${u.id}">Ver Mais</button
                </td>
                <td>${dataFormatada}</td>
                <td><button class="btnEditar" data-id="${u.id}">Editar</button></td>
                <td><button class="btnExcluir" data-id="${u.id}">Excluir</button></td>            
            </tr>
        `
    });
    tabela += `</table>`
    tabela += `
        <div class="buttons">
            <button class="btnAnterior">Anterior</button>
            <div>${paginaAtual}</div>
                <button class="btnProximo">Próximo</button>
        </div>        
        `
        res.innerHTML = tabela
    
}

btnListar.addEventListener('click', mostrarReuniao)

document.addEventListener('click', function(event){
    if(event.target.classList.contains('btnEditar')){
        modoEdicao = true
        let id = Number(event.target.dataset.id)
       indice = reuniao.findIndex(u => u.id === id)
        inputTitulo.value = reuniao[indice].titulo
        inputParticipantes.value = reuniao[indice].participantes
        inputResumo.value = reuniao[indice].resumo
        inputData.value = reuniao[indice].data
        ocultar.style.display = 'none'
        btnListar.style.display = 'none'
        res.innerHTML = ''
        btnCadastrar.textContent = 'Salvar'
    }
})


function editar(){
    let titulo = inputTitulo.value
    let participantes  = inputParticipantes.value.split(',').map(p => p.trim())
    let resumo = inputResumo.value
    let data = inputData.value

    reuniao[indice].titulo = titulo
    reuniao[indice].participantes = participantes
    reuniao[indice].resumo = resumo
    reuniao[indice].data = data

    ocultar.style.display = 'block'
    btnListar.style.display = 'block'
    btnCadastrar.textContent = 'Cadastrar Reunião'
    mostrarReuniao()

    inputTitulo.value = ''
    inputParticipantes.value = ''
    inputResumo.value = ''
    inputData.value = ''
    salvarConteudo()
}

document.addEventListener('click', function(event){
    if(event.target.classList.contains('btnExcluir')){
        let id = Number(event.target.dataset.id)
        indice = reuniao.findIndex(u => u.id === id)
        let confirmar = confirm("Deseja realizar está ação ?")

        if(confirmar){
            reuniao.splice(indice, 1)
            salvarConteudo()
            mostrarReuniao()
        }
    }
})

document.addEventListener('click', function(event){
    if(event.target.classList.contains('btnVerMais')){
        let id = Number(event.target.dataset.id)
        let filtro = reuniao.find(u => u.id === id)
        modal.classList.add('visivel')
        conteudoModal.textContent = filtro.resumo
        modalConteudo.classList.remove('pulso')
        void modalConteudo.offsetWidth
        modalConteudo.classList.add('pulso')

    }
})

function fecharModal(){
    modal.classList.remove('visivel')
}

btnFechar.addEventListener('click', fecharModal)

document.addEventListener('click', function(event){
    if(event.target.classList.contains('btnProximo')){
        paginaAtual++
        mostrarReuniao()
    }
})

document.addEventListener('click', function(event){
    if(event.target.classList.contains('btnAnterior')){
        if(paginaAtual > 1){
            paginaAtual--
            mostrarReuniao()
        }       
    }
})

let timer;
buscar.addEventListener('keyup', () => {

    clearTimeout(timer)
    timer = setTimeout(() =>{
        let busca = buscar.value
        if(busca.trim() == ''){
            res.innerHTML = ''
        }else{
        let filtrada = reuniao.filter(i => i.titulo.toLowerCase().includes(busca.toLowerCase()) || i.participantes.join(', ').toLowerCase().includes(busca.toLowerCase()))
        let tabela = `<table border="1">`
        tabela +=`
            <tr>
                <th>Titulo da Reunião</th>
                <th>Participantes</th>
                <th>Resumo da Reuniao</th>
                <th>Data da Reunião</th>
                <th></th>
                <th></th>
            </tr>
        `
        filtrada.forEach(e => {
            let dataFormadata = new Date(e.data).toLocaleDateString('pt-BR')
            tabela += `
                <tr>
                    <td>${e.titulo}</td>
                    <td>${e.participantes}</td>
                    <td>${e.resumo.substring(0, 20)}<button class="btnVerMais" data-id="${e.id}">Ver Mais</button></td>
                    <td>${dataFormadata}</td>
                    <td><button class="btnEditar" data-id="${e.id}">Editar</td>
                    <td><button class="btnExcluir" data-id="${e.id}">Excluir</td>
                </tr>
            `
        });
        tabela += `</table>`
        res.innerHTML = tabela}
    },300)
})

function mudarTema(){
    document.body.classList.toggle('escuro')
    salvarTema()
}

btnTema.addEventListener('click', mudarTema)


function salvarConteudo(){
    localStorage.setItem('reuniao', JSON.stringify(reuniao))
}

function salvarTema(){
    if(document.body.classList.contains('escuro')){
        localStorage.setItem('tema', 'escuro')
    }else{
        localStorage.setItem('tema', 'claro')
    }
}


function contagemPorReuniao(){
    // map retorna um array com subArrays que contem apenas  o elemento participantes(ou seja, o nome) ex: [jojo,[jojo,vv]]
    // flat: retorna um array dos subArrrays. ele faz [jojo,jojo,vv]
    //...new set remove os duplicados
    let participaReuniao = [...new Set(reuniao.map(u => u.participantes).flat())]
    // participaReuniao.sort((a,b) => a.localeCompare(b)) //Ordena por ordem alfabetica
    let arrayLength = []
    let tabela = `<table border ="1">`
        tabela += `
        <tr>
            <th>Participantes</th>
            <th>Quantidade de Reuniões</th>
        </tr>`
    for(let nome of participaReuniao){
        // procura no array reuniao o participante com o mesmo nome do indice atual(nome), retorna um array com todos os objetos desse participante
        let quantReuniao = reuniao.filter(u => u.participantes.includes(nome))
            // o array puxa nome e o tamanho do array quantReuniao
            arrayLength.push([nome,quantReuniao.length])
    }
    //ordena o array em ordem decrescente
            arrayLength.sort((a,b) => b[1] - a[1])
    //mostrando o array ordenado
    for(let n of arrayLength){
            tabela += `<tr>
                <td>${n[0]}</td>
                <td>${n[1]}</td>
            </tr>`
            }
    tabela += `</table>`
    res.innerHTML = tabela
}
btnProcurar.addEventListener('click', contagemPorReuniao)