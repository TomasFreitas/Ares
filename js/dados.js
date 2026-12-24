// Todo o conteúdo editável do site mora aqui: integrantes, anos, títulos e imprensa.

// Sem foto? Deixe `foto` de fora: o site desenha uma silhueta no lugar.
// A história tem três partes: `antes` da Ares, na `ares` e `hoje`, esta só para quem já saiu. Cada uma é um texto ou uma lista de parágrafos.
// Parte sem informação fica de fora. `fala` é citação literal e é opcional.
const PESSOAS = {
  ian: { nome: 'Ian Andrade', papel: 'Fundador',
    antes: 'Ian começou na robótica em 2017, na Escola Estadual Daniel Carneiro. Em 2018, disputou sua primeira Olimpíada Brasileira de Robótica e voltou com o prêmio de melhor escola pública.',
    ares: [
      'Em 2019, entrou no IFPB de Catolé do Rocha e foi direto procurar o professor Alexsandro, que conhecia como adversário. Fundou a equipe e deu a ela o nome do deus grego da guerra. Dos colegas que começaram com ele, nenhum outro ficou até o fim.',
      'Na estreia, com um robô de Lego, a Ares foi 3º lugar na regional e melhor escola pública na estadual. Depois da pandemia, Ian voltou como capitão de uma formação nova e deixou a equipe no pódio da Paraíba.'
    ],
    fala: 'Eu pensei: Ares, o deus da guerra. E aí eu falei: não, vai ser Ares e vamos.' },
  alex: { nome: 'Alexsandro Trindade', papel: 'Treinador', foto: 'assets/equipe/alex.webp?v=4',
    antes: 'Pioneiro da robótica no sertão paraibano, o professor Alexsandro já treinava equipes no IFPB de Catolé do Rocha antes de a Ares existir.',
    ares: 'Em 2019, recebeu Ian no processo seletivo e o incentivou a seguir na robótica. Dali saiu a primeira Ares. Desde então, treinou todas as formações, até a que vai ao mundial na Grécia.',
    fala: 'Eles treinavam manhã, tarde e noite, mesmo na greve eles iam.' },
  fernando: { nome: 'Fernando Otto', papel: 'Programador', foto: 'assets/equipe/fernando.webp?v=4',
    ares: [
      'Fernando entrou em 2022, pelo processo seletivo de robótica, no 1º ano do curso técnico em informática do IFPB de Catolé do Rocha.',
      'Foi o capitão em 2023 e 2024, os dois anos em que a equipe venceu a Paraíba na Olimpíada Brasileira de Robótica. Hoje segue no código: é ele quem ensina o robô a ler a pista e a decidir sozinho.'
    ] },
  alan: { nome: 'Alan Brito', papel: 'Integrante', foto: 'assets/equipe/alan.webp?v=4',
    ares: 'Alan competiu por três temporadas: a do pódio estadual, em 2022, e as duas em que a equipe chegou à final nacional da Olimpíada Brasileira de Robótica, em Salvador e em Goiânia.' },
  tomas: { nome: 'Tomás Freitas', papel: 'Engenheiro', foto: 'assets/equipe/tomas.webp?v=4',
    ares: [
      'Atual capitão da Ares, Tomás participa de cada robô do começo ao fim, da engenharia à programação.',
      'Fez o técnico em informática no IFPB de Catolé do Rocha e hoje cursa Análise e Desenvolvimento de Sistemas no campus de Cajazeiras, para onde a equipe também foi.'
    ],
    fala: 'Conseguimos compreender que a vitória só vem com muita batalha e esforço, e que persistir é o mais importante.' },
  raisla: { nome: 'Raisla Fernandes', papel: 'Integrante', foto: 'assets/equipe/raisla.webp?v=4',
    ares: [
      'Raisla fez parte da equipe do primeiro título estadual da Olimpíada Brasileira de Robótica, em 2023, e da que terminou como a quarta melhor do Brasil, em 2024.',
      'No dia do bicampeonato estadual, contou à imprensa o que o caminho exigiu.'
    ],
    fala: 'A robótica mudou a minha vida. Foi um processo difícil, tivemos que fazer muitas mudanças no nosso robô, mas chegou ao ponto de não encontrar nenhum erro.' },
  jeffersson: { nome: 'Jeffersson Kauan', papel: 'Programador', foto: 'assets/equipe/jeffersson.webp?v=4',
    antes: 'De 2022 a 2024, Jeffersson competiu por outra equipe de robótica, a Spartacus.',
    ares: 'Entrou em 2025, na mudança para Cajazeiras, e trabalhou na programação dos robôs. Logo no primeiro ano, a equipe foi vice-campeã nacional no Sumô 1,5 kg e garantiu a vaga para o Chile.',
    hoje: 'Continua no curso de Análise e Desenvolvimento de Sistemas e trabalha como técnico de TI em uma empresa.' }
};

// A formação de 2027, da esquerda para a direita, com o capitão no meio.
const EQUIPE = [
  { id: 'fernando', papel: 'Programador', texto: 'Escreve o código que faz o robô ler a pista, achar o adversário e decidir sozinho o próximo movimento.' },
  { id: 'tomas', papel: 'Engenheiro', texto: 'Atual capitão da Ares. Participa de cada robô do começo ao fim, da engenharia à programação.' },
  { id: 'alex', papel: 'Treinador', texto: 'Pioneiro da robótica no sertão paraibano. O professor que formou a primeira Ares e hoje prepara a equipe para o mundial.' }
];

// `equipe` é a fila da frente, da esquerda para a direita, e `atras` é a de trás. O `capitao` fica na frente de todos.
// Ano sem equipe leva `pausa`: a palavra ocupa o lugar das pessoas.
const ANOS = [
  { ano: 2019, capitao: 'ian', equipe: ['ian', 'alex'],
    frase: 'Ian é o primeiro capitão. A Ares estreia na Olimpíada Brasileira de Robótica e já sobe ao pódio.',
    feitos: ['3º lugar na etapa regional da OBR', 'Melhor Escola Pública na final estadual da OBR'] },
  { ano: 2020, equipe: [], pausa: 'Pandemia', frase: 'O ano em que tudo parou.', feitos: [] },
  { ano: 2021, equipe: [], pausa: 'Pandemia', frase: 'Mais um ano de espera. A volta vem em 2022, com uma formação nova.', feitos: [] },
  { ano: 2022, capitao: 'ian', equipe: ['fernando', 'ian', 'alex'], atras: ['alan', 'tomas'],
    frase: 'Depois da pandemia, a Ares volta com uma formação nova e vence os primeiros títulos, no sumô online.',
    campea: 'Sumô 1,5 kg no International Tournament of Robots e na etapa nacional do Torneio Juvenil de Robótica, online',
    feitos: ['3º lugar na etapa estadual da OBR', '2º lugar no Enartec, do SESI de Sousa', '2º lugar na Viagem ao Centro da Terra, no International Tournament of Robots e no Torneio Juvenil de Robótica'] },
  { ano: 2023, capitao: 'fernando', equipe: ['tomas', 'fernando', 'alex'], atras: ['alan', 'raisla'],
    frase: 'Três estudantes do interior do Rio Grande do Norte cruzam a divisa para estudar no IFPB de Catolé do Rocha. Vem o primeiro título estadual da OBR.',
    campea: '2 na OBR, 2 no TJR estadual, 1 no ITR e o de campeã geral na Mostra de Robótica do IFPB',
    feitos: ['8º lugar do Brasil na OBR, em Salvador', 'Prêmio de Melhor Estratégia de Resgate na OBR nacional', 'Finalista da Mostra Nacional de Robótica, com bolsa CNPq Júnior'] },
  { ano: 2024, capitao: 'fernando', equipe: ['tomas', 'fernando', 'alex'], atras: ['alan', 'raisla'],
    frase: 'Bicampeã estadual da OBR e quarta melhor equipe do Brasil.',
    campea: '3 no TJR estadual, 3 na Robotec Paraíba e 2 na OBR',
    feitos: ['4º lugar do Brasil na OBR, em Goiânia', 'Prêmio de Divulgação Científica na OBR nacional', 'Convocada para a Super Regional das Américas e para a RoboCup 2025'] },
  { ano: 2025, capitao: 'tomas', equipe: ['fernando', 'tomas', 'alex'], atras: ['jeffersson'],
    frase: 'A equipe chega a Cajazeiras e garante, em São Paulo, a vaga para o torneio internacional no Chile.',
    campea: 'Campeã estadual no Sumô 1,5 kg, Torneio Juvenil de Robótica',
    feitos: ['Vice-campeã nacional no Sumô 1,5 kg, Torneio Juvenil de Robótica'] },
  { ano: 2026, capitao: 'tomas', equipe: ['fernando', 'tomas', 'alex'], atras: ['jeffersson'],
    frase: 'O maior ano da história: três títulos no Chile, ouro no Maranhão e no Ceará, e a vaga para o mundial na Grécia.',
    campea: '4 no TJR estadual, 3 no ITR do Chile, Liga Nacional de Robótica, CONNEPI e Sumô Sertão Challenge',
    feitos: ['2º lugar no Cabo de Guerra, International Tournament of Robots, em Santiago', 'Classificada para representar o Brasil no mundial, na Grécia'] },
  { ano: 2027, capitao: 'tomas', equipe: ['fernando', 'tomas', 'alex'],
    frase: 'Temporada nova, com a vaga no mundial da Grécia já garantida.', feitos: [] }
];

// Ordem na parede de integrantes: os principais no meio, os demais nos cantos.
const ORDEM = ['raisla', 'ian', 'tomas', 'alex', 'fernando', 'jeffersson', 'alan'];

const LUGARES = {
  catole: ['Catolé do Rocha', -37.747, -6.344], cajazeiras: ['Cajazeiras', -38.557, -6.89],
  salvador: ['Salvador', -38.5, -12.97], goiania: ['Goiânia', -49.25, -16.68], saopaulo: ['São Paulo', -46.63, -23.55],
  santiago: ['Santiago', -70.65, -33.45], maranhao: ['Maranhão', -44.3, -2.6], grecia: ['Grécia', 23.7, 38]
};

const TJR = 'Torneio Juvenil de Robótica', OBR = 'Olimpíada Brasileira de Robótica', ITR = 'International Tournament of Robots';

// A história em paradas. Critério: só competições nacionais e internacionais, além do começo e da próxima viagem.
// Estaduais e regionais ficam nos Títulos e no Hall da Fama. Toda parada tem os mesmos campos.
// `quadro` é o que o mapa mostra ([oeste, sul, leste, norte], em graus), `destaque` são as regiões em preto.
const HISTORIA = [
  { ano: '2019', parada: 'Catolé do Rocha', feito: 'O começo', prova: 'IFPB de Catolé do Rocha',
    texto: 'Ian Andrade entra no instituto, procura o professor Alexsandro Trindade e funda a equipe.',
    quadro: [-39, -8.5, -34.6, -5.7], destaque: [], rota: ['catole'] },
  { ano: '2022', parada: 'Online', feito: '2 títulos', prova: `${ITR} e final nacional do ${TJR}, online`,
    texto: 'Os primeiros da história, no Sumô 1,5 kg, sem sair de casa.',
    quadro: [-42, -10.6, -33, -3], destaque: [], rota: ['catole'] },
  { ano: '2023', parada: 'Salvador', feito: '8º do Brasil', prova: `Final nacional da ${OBR}`,
    texto: 'No mesmo ano, mais um título no International Tournament of Robots, online, no Sumô 1,5 kg.',
    quadro: [-47, -18.6, -33.5, -2], destaque: ['29'], rota: ['catole', 'salvador'] },
  { ano: '2024', parada: 'Goiânia', feito: '4º do Brasil', prova: `Final nacional da ${OBR}`,
    texto: 'Bicampeã paraibana, a equipe volta com a convocação para a RoboCup.',
    quadro: [-56, -21, -33, -1], destaque: ['52'], rota: ['catole', 'goiania'] },
  { ano: '2025', parada: 'São Paulo', feito: 'Vice do Brasil', prova: `Final nacional do ${TJR}`,
    texto: 'Já em Cajazeiras, a Ares garante a vaga para o torneio internacional no Chile.',
    quadro: [-62, -30, -33, 1], destaque: ['35'], rota: ['cajazeiras', 'saopaulo'] },
  { ano: '2026', parada: 'Santiago', feito: '3 títulos', prova: ITR,
    texto: 'No Chile, vitórias no Sumô, no Resgate no Plano e no Resgate de Alto Risco.',
    quadro: [-84, -46, -32, 6], destaque: ['CHL'], rota: ['cajazeiras', 'santiago'] },
  { ano: '2026', parada: 'Maranhão', feito: 'Campeã nacional', prova: 'Liga Nacional de Robótica',
    texto: 'O ouro no Sumô 1,5 kg vale a vaga no mundial.',
    quadro: [-51, -13, -33, 1], destaque: ['21'], rota: ['cajazeiras', 'maranhao'] },
  { ano: '2027', parada: 'Grécia', feito: 'Rumo ao mundial', prova: 'Próxima parada',
    texto: 'A vaga está garantida. Falta a viagem.', chamada: 'Leve a Ares à Grécia',
    quadro: [-66, -32, 42, 58], destaque: ['GRC'], rota: ['cajazeiras', 'grecia'], falta: true }
];

// Um título por linha: [ano, modalidade, competição, lugar]
const TITULOS = [
  [2022, 'Sumô 1,5 kg', ITR, 'Online'],
  [2022, 'Sumô 1,5 kg', `${TJR}, etapa nacional`, 'Online'],
  [2023, 'Sumô 1,5 kg', `${TJR}, etapa estadual`, 'Paraíba'],
  [2023, 'Resgate no Plano', `${TJR}, etapa estadual`, 'Paraíba'],
  [2023, 'Resgate', `${OBR}, etapa regional`, 'Paraíba'],
  [2023, 'Resgate', `${OBR}, etapa estadual`, 'Paraíba'],
  [2023, 'Sumô 1,5 kg', ITR, 'Online'],
  [2023, 'Campeã geral', 'Mostra de Robótica do IFPB', 'Paraíba'],
  [2024, 'Sumô 1,5 kg', `${TJR}, etapa estadual`, 'Paraíba'],
  [2024, 'Resgate no Plano', `${TJR}, etapa estadual`, 'Paraíba'],
  [2024, 'Cabo de Guerra', `${TJR}, etapa estadual`, 'Paraíba'],
  [2024, 'Resgate', `${OBR}, etapa regional`, 'Paraíba'],
  [2024, 'Resgate', `${OBR}, etapa estadual`, 'Paraíba'],
  [2024, 'Sumô 1,5 kg', 'Robotec Paraíba', 'Paraíba'],
  [2024, 'Resgate', 'Robotec Paraíba', 'Paraíba'],
  [2024, 'Sumô 500 g Controlado', 'Robotec Paraíba', 'Paraíba'],
  [2025, 'Sumô 1,5 kg', `${TJR}, etapa estadual`, 'Paraíba'],
  [2026, 'Sumô 1,5 kg', `${TJR}, etapa estadual`, 'Paraíba'],
  [2026, 'Resgate no Plano', `${TJR}, etapa estadual`, 'Paraíba'],
  [2026, 'Sumô Controlado 1,5 kg', `${TJR}, etapa estadual`, 'Paraíba'],
  [2026, 'Resgate de Alto Risco', `${TJR}, etapa estadual`, 'Paraíba'],
  [2026, 'Sumô 1,5 kg', ITR, 'Santiago, Chile'],
  [2026, 'Resgate no Plano', ITR, 'Santiago, Chile'],
  [2026, 'Resgate de Alto Risco', ITR, 'Santiago, Chile'],
  [2026, 'Sumô 1,5 kg', 'Liga Nacional de Robótica', 'Maranhão'],
  [2026, 'Sumô 1,5 kg', 'CONNEPI', 'Ceará'],
  [2026, 'Sumô 1,5 kg', 'Sumô Sertão Challenge', 'Cajazeiras, Paraíba']
];

// A manchete é o título da matéria. `trecho` é citação literal; `quem`, o autor da fala (ou nada, se for do texto).
// A primeira matéria abre a seção. A que tem `fala: true` aparece como citação em destaque.
const IMPRENSA = [
  { veiculo: 'CBN Paraíba', data: '18 dez 2026', url: 'https://cbnparaiba.com.br/estudante-do-sertao-paraibano-conquista-ouro-em-robotica-e-vai-representar-o-brasil-na-grecia/',
    manchete: 'Estudante do sertão paraibano conquista ouro em robótica e vai representar o Brasil na Grécia',
    trecho: 'A vaga para o mundial na Grécia já havia sido conquistada na Liga Nacional de Robótica, no Maranhão.' },
  { veiculo: 'Blog do Cristiano Alves', data: '20 dez 2026', url: 'https://www.blogdocristianoalves.com.br/2026/12/estudante-do-sertao-paraibano-conquista.html',
    manchete: 'Estudante do sertão paraibano conquista ouro em robótica e vai representar o Brasil na Grécia' },
  { veiculo: 'Canal Noite', data: '1 abr 2026', url: 'https://canalnoite.com.br/alunos-do-ifpb-cajazeiras-conquistam-vaga-para-competicoes-de-robotica-no-chile-e-na-argentina/',
    manchete: 'Alunos do IFPB Cajazeiras conquistam vaga para competições de robótica no Chile e na Argentina',
    trecho: 'A conquista marca um avanço significativo para a robótica paraibana e reforça a presença do IFPB no cenário global de tecnologia.' },
  { veiculo: 'Difusora 1', data: '1 abr 2026', url: 'https://difusora1.com.br/alunos-de-cajazeiras-garantem-vaga-para-torneios-de-robotica-no-chile-e-na-argentina/',
    manchete: 'Alunos de Cajazeiras garantem vaga para torneios de robótica no Chile e na Argentina',
    trecho: 'A conquista reforça o trabalho de pesquisa e inovação desenvolvido no campus e projeta Cajazeiras no cenário internacional da robótica educacional.' },
  { veiculo: 'Portal da Capital', data: '2 set 2024', url: 'https://www.portaldacapital.com/2024/09/02/etapa-estadual-da-olimpiada-brasileira-de-robotica-premia-12-equipes-de-resgate-e-artistica/',
    manchete: 'Etapa Estadual da Olimpíada Brasileira de Robótica premia 12 equipes de resgate e artística',
    trecho: 'Eles treinavam manhã, tarde e noite, mesmo na greve eles iam.', quem: 'Alexsandro Trindade, treinador' },
  { veiculo: 'Portal IBI', data: '31 ago 2024', url: 'https://ibi.ong.br/noticia/138467/etapa-estadual-da-olimpiada-brasileira-de-robotica-premia-12-equipes-nas-modalidades-resgate-e-artistica',
    manchete: 'Etapa Estadual da Olimpíada Brasileira de Robótica premia 12 equipes nas modalidades resgate e artística',
    trecho: 'A robótica mudou a minha vida.', quem: 'Raisla Fernandes, integrante' },
  { veiculo: 'Vale do Piancó', data: '11 set 2023', url: 'https://valedopianco.com.br/noticia/49159/alunos-do-ifpb-de-catole-do-rocha-se-classificaram-para-competicao-nacional-de-robotica.html',
    manchete: 'Alunos do IFPB de Catolé do Rocha se classificaram para competição nacional de robótica' },
  { veiculo: 'Portal IFPB', data: '5 set 2023', url: 'https://www.ifpb.edu.br/noticias/2023/09/grupo-de-robotica-de-catole-do-rocha-se-classifica-para-etapa-final-da-obr',
    manchete: 'Grupo de robótica de Catolé do Rocha se classifica para etapa final da OBR',
    trecho: 'Conseguimos compreender que a vitória só vem com muita batalha e esforço, e que persistir é o mais importante.', quem: 'Tomás Freitas, integrante' },
  { veiculo: 'Governo da Paraíba', data: '3 set 2023', url: 'https://fundac.pb.gov.br/diretas/secretaria-da-ciencia-tecnologia-inovacao-e-ensino-superior/noticias/estudantes-mostram-talento-e-conhecimento-na-olimpiada-brasileira-de-robotica',
    manchete: 'Estudantes mostram talento e conhecimento na Olimpíada Brasileira de Robótica',
    fala: true, trecho: 'Começamos a rodada da regional em 10º lugar e terminamos campeões estaduais.', quem: 'Tomás Freitas, integrante' },
  { veiculo: 'Governo da Paraíba', data: '1 set 2023', url: 'https://fundac.pb.gov.br/diretas/secretaria-da-ciencia-tecnologia-inovacao-e-ensino-superior/noticias/etapa-estadual-da-obr-classifica-quatro-equipes-para-competicao-nacional',
    manchete: 'Etapa estadual da OBR classifica quatro equipes para competição nacional',
    trecho: 'Todo mundo se ajuda. Se não for assim, o negócio não anda para canto nenhum.', quem: 'Tomás Freitas, integrante' },
  { veiculo: 'Portal IFPB', data: '12 set 2022', url: 'https://www.ifpb.edu.br/campus/catoledorocha/noticias/2022/09/alunos-do-campus-catole-do-rocha-sao-destaque-na-etapa-estadual-da-olimpiada-brasileira-de-robotica-edicao-2022',
    manchete: 'Estudantes de Catolé irão para a nacional da Olimpíada Brasileira de Robótica',
    trecho: 'A robótica é algo que nos desperta um grande interesse.', quem: 'Equipe Ares' },
  { veiculo: 'Portal IFPB', data: '9 set 2019', url: 'https://www.ifpb.edu.br/campus/catoledorocha/noticias/2019/09/alunos-do-campus-catole-do-rocha-sao-destaques-na-xiii-olimpiada-brasileira-de-robotica-2013-etapa-paraiba',
    manchete: 'Alunos do campus Catolé do Rocha são destaques na XIII Olimpíada Brasileira de Robótica, etapa Paraíba' }
];
