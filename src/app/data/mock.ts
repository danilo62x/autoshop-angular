import type {
  Appointment,
  Client,
  Mechanic,
  OrderItem,
  Part,
  Service,
  ServiceOrder,
  Vehicle,
  SeriesPoint,
} from './types'

// Curated Unsplash sets por tema (IDs verificados). Mecânicos → pessoas,
// banners/oficina → automotive. Determinístico por seed.
const IMG: Record<string, string[]> = {
  automotive: ['1558618666-fcd25c85cd64', '1619642751034-765dfdf7c58e', '1487754180451-c456f719a1fc', '1503376780353-7e6692767b70', '1530046339160-ce3e530c7d2f', '1492144534655-ae79c964c9d7', '1625047509168-a7026f36de04', '1614026480209-cd9934144671', '1517524008697-84bbe3c3fd98', '1615906655593-ad0386982a0f'],
  people: ['1500648767791-00dcc994a43e', '1494790108377-be9c29b29330', '1507003211169-0a1dd7228f2d', '1438761681033-6461ffad8d80', '1633332755192-727a05c4013d', '1573496359142-b8d87734a5a2'],
}
function imgHash(s: string): number { let h = 0; for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0; return h }
function unsplash(id: string, w: number, h: number): string {
  return `https://images.unsplash.com/photo-${id}?w=${w}&h=${h}&fit=crop&q=70&auto=format`
}
/** Photo URL relevante ao conteúdo (determinístico via seed + index). */
export function photoUrl(seed: string, i: number, w = 800, h = 600): string {
  const ids = IMG['automotive']
  return unsplash(ids[imgHash(`${seed}-${i}`) % ids.length], w, h)
}
const av = (seed: string) => unsplash(IMG['people'][imgHash(`mec-${seed}`) % IMG['people'].length], 120, 120)

// ISO helper relative to "now" so the agenda / today metrics always have data.
function isoAt(dayOffset: number, hour: number, minute = 0): string {
  const d = new Date()
  d.setDate(d.getDate() + dayOffset)
  d.setHours(hour, minute, 0, 0)
  return d.toISOString()
}
function isoDate(dayOffset: number): string {
  const d = new Date()
  d.setDate(d.getDate() + dayOffset)
  d.setHours(9, 0, 0, 0)
  return d.toISOString()
}

// ---- Mechanics ----------------------------------------------------------

export const MECHANICS: Mechanic[] = [
  { id: 1, name: 'Carlos Mendes', specialty: 'motor', avatar: av('1'), completedOrders: 482 },
  { id: 2, name: 'Rafael Souza', specialty: 'freios', avatar: av('2'), completedOrders: 365 },
  { id: 3, name: 'Júlia Pereira', specialty: 'eletrica', avatar: av('3'), completedOrders: 298 },
  { id: 4, name: 'André Lima', specialty: 'suspensao', avatar: av('4'), completedOrders: 410 },
  { id: 5, name: 'Bruno Castro', specialty: 'arcondicionado', avatar: av('5'), completedOrders: 187 },
  { id: 6, name: 'Marina Rocha', specialty: 'revisao', avatar: av('6'), completedOrders: 233 },
]

// ---- Services (catalog) -------------------------------------------------

export const SERVICES: Service[] = [
  { id: 1, name: 'Revisão completa', category: 'revisao', price: 380, estimatedTime: 120, description: 'Checklist de 40 itens com diagnóstico geral do veículo.' },
  { id: 2, name: 'Troca de óleo e filtro', category: 'revisao', price: 160, estimatedTime: 45, description: 'Troca de óleo do motor e filtro com verificação de níveis.' },
  { id: 3, name: 'Troca de pastilhas de freio', category: 'freios', price: 220, estimatedTime: 60, description: 'Substituição das pastilhas dianteiras e inspeção dos discos.' },
  { id: 4, name: 'Troca de discos de freio', category: 'freios', price: 340, estimatedTime: 90, description: 'Substituição de discos e pastilhas com sangria do sistema.' },
  { id: 5, name: 'Alinhamento e balanceamento', category: 'suspensao', price: 150, estimatedTime: 50, description: 'Alinhamento de direção e balanceamento das quatro rodas.' },
  { id: 6, name: 'Troca de amortecedores', category: 'suspensao', price: 480, estimatedTime: 120, description: 'Substituição do par de amortecedores e batentes.' },
  { id: 7, name: 'Diagnóstico elétrico', category: 'eletrica', price: 180, estimatedTime: 60, description: 'Leitura de erros via scanner e teste de bateria/alternador.' },
  { id: 8, name: 'Troca de bateria', category: 'eletrica', price: 90, estimatedTime: 20, description: 'Substituição de bateria com teste do sistema de carga.' },
  { id: 9, name: 'Retífica de motor', category: 'motor', price: 2600, estimatedTime: 1440, description: 'Retífica completa do bloco com substituição de juntas.' },
  { id: 10, name: 'Higienização do ar-condicionado', category: 'arcondicionado', price: 130, estimatedTime: 40, description: 'Limpeza, troca do filtro de cabine e recarga de gás.' },
]

// ---- Parts / stock ------------------------------------------------------

export const PARTS: Part[] = [
  { id: 1, name: 'Óleo sintético 5W30 (litro)', code: 'OL-5W30', price: 48, cost: 30, stock: 64, minStock: 20, supplier: 'Lubrax Distribuidora' },
  { id: 2, name: 'Filtro de óleo', code: 'FO-1001', price: 35, cost: 18, stock: 42, minStock: 15, supplier: 'Tecfil Peças' },
  { id: 3, name: 'Filtro de ar', code: 'FA-2002', price: 52, cost: 28, stock: 28, minStock: 12, supplier: 'Tecfil Peças' },
  { id: 4, name: 'Filtro de combustível', code: 'FC-3003', price: 44, cost: 22, stock: 8, minStock: 10, supplier: 'Bosch Auto' },
  { id: 5, name: 'Pastilha de freio dianteira (jogo)', code: 'PF-D100', price: 180, cost: 110, stock: 22, minStock: 8, supplier: 'Fras-le Freios' },
  { id: 6, name: 'Pastilha de freio traseira (jogo)', code: 'PF-T100', price: 160, cost: 95, stock: 5, minStock: 8, supplier: 'Fras-le Freios' },
  { id: 7, name: 'Disco de freio dianteiro', code: 'DF-D200', price: 240, cost: 150, stock: 14, minStock: 6, supplier: 'Fremax' },
  { id: 8, name: 'Amortecedor dianteiro', code: 'AM-D300', price: 320, cost: 210, stock: 9, minStock: 4, supplier: 'Cofap Suspensão' },
  { id: 9, name: 'Amortecedor traseiro', code: 'AM-T300', price: 280, cost: 180, stock: 3, minStock: 4, supplier: 'Cofap Suspensão' },
  { id: 10, name: 'Bateria 60Ah', code: 'BA-60', price: 420, cost: 290, stock: 11, minStock: 5, supplier: 'Moura Baterias' },
  { id: 11, name: 'Vela de ignição (unidade)', code: 'VE-101', price: 38, cost: 19, stock: 88, minStock: 30, supplier: 'NGK Brasil' },
  { id: 12, name: 'Cabo de vela (jogo)', code: 'CV-102', price: 140, cost: 80, stock: 16, minStock: 6, supplier: 'NGK Brasil' },
  { id: 13, name: 'Correia dentada', code: 'CD-401', price: 190, cost: 120, stock: 12, minStock: 5, supplier: 'Gates Brasil' },
  { id: 14, name: 'Kit de embreagem', code: 'EM-500', price: 880, cost: 600, stock: 4, minStock: 3, supplier: 'Luk Embreagens' },
  { id: 15, name: 'Pneu aro 15', code: 'PN-15', price: 360, cost: 250, stock: 24, minStock: 8, supplier: 'Pirelli Pneus' },
  { id: 16, name: 'Pneu aro 16', code: 'PN-16', price: 430, cost: 300, stock: 18, minStock: 8, supplier: 'Pirelli Pneus' },
  { id: 17, name: 'Pneu aro 17', code: 'PN-17', price: 520, cost: 370, stock: 6, minStock: 8, supplier: 'Pirelli Pneus' },
  { id: 18, name: 'Fluido de freio DOT4 (litro)', code: 'FL-DOT4', price: 36, cost: 16, stock: 30, minStock: 10, supplier: 'Bosch Auto' },
  { id: 19, name: 'Aditivo radiador (litro)', code: 'AD-RAD', price: 28, cost: 12, stock: 40, minStock: 12, supplier: 'Paraflu' },
  { id: 20, name: 'Filtro de cabine', code: 'FB-700', price: 58, cost: 30, stock: 19, minStock: 8, supplier: 'Tecfil Peças' },
  { id: 21, name: 'Lâmpada H4', code: 'LP-H4', price: 24, cost: 11, stock: 72, minStock: 24, supplier: 'Philips Auto' },
  { id: 22, name: 'Palheta limpador (par)', code: 'PL-200', price: 60, cost: 32, stock: 35, minStock: 12, supplier: 'Bosch Auto' },
  { id: 23, name: 'Sensor de oxigênio', code: 'SO-810', price: 280, cost: 190, stock: 7, minStock: 4, supplier: 'Bosch Auto' },
  { id: 24, name: 'Bobina de ignição', code: 'BI-811', price: 210, cost: 140, stock: 2, minStock: 4, supplier: 'Bosch Auto' },
  { id: 25, name: 'Bomba de combustível', code: 'BC-820', price: 460, cost: 320, stock: 5, minStock: 3, supplier: 'Delphi' },
  { id: 26, name: 'Junta do cabeçote', code: 'JC-900', price: 320, cost: 210, stock: 8, minStock: 3, supplier: 'Sabó Juntas' },
  { id: 27, name: 'Coxim do motor', code: 'CX-901', price: 150, cost: 90, stock: 14, minStock: 6, supplier: 'Cofap Suspensão' },
  { id: 28, name: 'Gás R134a (recarga)', code: 'GR-134', price: 120, cost: 60, stock: 26, minStock: 10, supplier: 'Climatiza Auto' },
  { id: 29, name: 'Terminal de direção', code: 'TD-310', price: 95, cost: 55, stock: 13, minStock: 6, supplier: 'Nakata' },
  { id: 30, name: 'Bandeja de suspensão', code: 'BS-320', price: 260, cost: 170, stock: 4, minStock: 4, supplier: 'Nakata' },
]

// ---- Clients ------------------------------------------------------------

export const CLIENTS: Client[] = [
  { id: 1, name: 'João Almeida', email: 'joao.almeida@email.com', phone: '+55 11 98800-1001', city: 'São Paulo, SP', since: '2021-03-12', notes: 'Cliente frequente — prefere contato por WhatsApp.' },
  { id: 2, name: 'Maria Santos', email: 'maria.santos@email.com', phone: '+55 11 98800-1002', city: 'Guarulhos, SP', since: '2022-06-01', notes: '' },
  { id: 3, name: 'Pedro Oliveira', email: 'pedro.oliveira@email.com', phone: '+55 11 98800-1003', city: 'São Paulo, SP', since: '2020-11-20', notes: 'Frota de 2 veículos.' },
  { id: 4, name: 'Ana Costa', email: 'ana.costa@email.com', phone: '+55 11 98800-1004', city: 'Osasco, SP', since: '2023-01-15', notes: '' },
  { id: 5, name: 'Lucas Ferreira', email: 'lucas.ferreira@email.com', phone: '+55 11 98800-1005', city: 'São Paulo, SP', since: '2019-09-08', notes: '' },
  { id: 6, name: 'Beatriz Lima', email: 'beatriz.lima@email.com', phone: '+55 11 98800-1006', city: 'Santo André, SP', since: '2022-04-22', notes: 'Pagamento sempre via PIX.' },
  { id: 7, name: 'Rodrigo Alves', email: 'rodrigo.alves@email.com', phone: '+55 11 98800-1007', city: 'São Paulo, SP', since: '2021-08-30', notes: '' },
  { id: 8, name: 'Camila Rocha', email: 'camila.rocha@email.com', phone: '+55 11 98800-1008', city: 'Diadema, SP', since: '2023-05-10', notes: '' },
  { id: 9, name: 'Felipe Martins', email: 'felipe.martins@email.com', phone: '+55 11 98800-1009', city: 'São Paulo, SP', since: '2020-02-18', notes: '' },
  { id: 10, name: 'Patrícia Gomes', email: 'patricia.gomes@email.com', phone: '+55 11 98800-1010', city: 'São Bernardo, SP', since: '2022-12-03', notes: '' },
  { id: 11, name: 'Gustavo Dias', email: 'gustavo.dias@email.com', phone: '+55 11 98800-1011', city: 'São Paulo, SP', since: '2021-07-14', notes: '' },
  { id: 12, name: 'Larissa Nunes', email: 'larissa.nunes@email.com', phone: '+55 11 98800-1012', city: 'Barueri, SP', since: '2023-03-27', notes: '' },
  { id: 13, name: 'Marcos Pinto', email: 'marcos.pinto@email.com', phone: '+55 11 98800-1013', city: 'São Paulo, SP', since: '2019-12-19', notes: 'Veículo de trabalho — prioridade.' },
  { id: 14, name: 'Juliana Cardoso', email: 'juliana.cardoso@email.com', phone: '+55 11 98800-1014', city: 'Mauá, SP', since: '2022-09-05', notes: '' },
  { id: 15, name: 'Thiago Barbosa', email: 'thiago.barbosa@email.com', phone: '+55 11 98800-1015', city: 'São Paulo, SP', since: '2021-05-23', notes: '' },
  { id: 16, name: 'Renata Moreira', email: 'renata.moreira@email.com', phone: '+55 11 98800-1016', city: 'Cotia, SP', since: '2023-02-11', notes: '' },
  { id: 17, name: 'Diego Ramos', email: 'diego.ramos@email.com', phone: '+55 11 98800-1017', city: 'São Paulo, SP', since: '2020-06-30', notes: '' },
  { id: 18, name: 'Fernanda Teixeira', email: 'fernanda.teixeira@email.com', phone: '+55 11 98800-1018', city: 'Taboão da Serra, SP', since: '2022-10-17', notes: '' },
]

// ---- Vehicles -----------------------------------------------------------

export const VEHICLES: Vehicle[] = [
  { id: 1, plate: 'ABC1D23', brand: 'Volkswagen', model: 'Gol', year: 2018, km: 78400, color: 'Prata', clientId: 1 },
  { id: 2, plate: 'DEF2E34', brand: 'Chevrolet', model: 'Onix', year: 2020, km: 45200, color: 'Branco', clientId: 2 },
  { id: 3, plate: 'GHI3F45', brand: 'Fiat', model: 'Argo', year: 2021, km: 32100, color: 'Vermelho', clientId: 3 },
  { id: 4, plate: 'JKL4G56', brand: 'Toyota', model: 'Corolla', year: 2019, km: 96800, color: 'Preto', clientId: 3 },
  { id: 5, plate: 'MNO5H67', brand: 'Honda', model: 'Civic', year: 2017, km: 112300, color: 'Cinza', clientId: 4 },
  { id: 6, plate: 'PQR6I78', brand: 'Hyundai', model: 'HB20', year: 2022, km: 18700, color: 'Azul', clientId: 5 },
  { id: 7, plate: 'STU7J89', brand: 'Renault', model: 'Kwid', year: 2021, km: 27400, color: 'Laranja', clientId: 6 },
  { id: 8, plate: 'VWX8K90', brand: 'Ford', model: 'Ka', year: 2016, km: 134500, color: 'Prata', clientId: 7 },
  { id: 9, plate: 'YZA9L01', brand: 'Jeep', model: 'Renegade', year: 2020, km: 54900, color: 'Verde', clientId: 8 },
  { id: 10, plate: 'BCD1M12', brand: 'Volkswagen', model: 'Polo', year: 2021, km: 29800, color: 'Branco', clientId: 9 },
  { id: 11, plate: 'EFG2N23', brand: 'Chevrolet', model: 'Tracker', year: 2022, km: 21300, color: 'Preto', clientId: 10 },
  { id: 12, plate: 'HIJ3O34', brand: 'Fiat', model: 'Mobi', year: 2019, km: 67200, color: 'Vermelho', clientId: 11 },
  { id: 13, plate: 'KLM4P45', brand: 'Nissan', model: 'Kicks', year: 2020, km: 48600, color: 'Cinza', clientId: 12 },
  { id: 14, plate: 'NOP5Q56', brand: 'Toyota', model: 'Hilux', year: 2018, km: 158900, color: 'Prata', clientId: 13 },
  { id: 15, plate: 'QRS6R67', brand: 'Honda', model: 'Fit', year: 2017, km: 102400, color: 'Azul', clientId: 14 },
  { id: 16, plate: 'TUV7S78', brand: 'Hyundai', model: 'Creta', year: 2021, km: 33700, color: 'Branco', clientId: 15 },
  { id: 17, plate: 'WXY8T89', brand: 'Renault', model: 'Duster', year: 2019, km: 71500, color: 'Marrom', clientId: 16 },
  { id: 18, plate: 'ZAB9U90', brand: 'Ford', model: 'EcoSport', year: 2018, km: 89300, color: 'Preto', clientId: 17 },
  { id: 19, plate: 'CDE1V12', brand: 'Volkswagen', model: 'T-Cross', year: 2022, km: 16400, color: 'Cinza', clientId: 18 },
  { id: 20, plate: 'FGH2W23', brand: 'Chevrolet', model: 'Cruze', year: 2019, km: 64800, color: 'Branco', clientId: 1 },
  { id: 21, plate: 'IJK3X34', brand: 'Fiat', model: 'Toro', year: 2021, km: 38900, color: 'Vermelho', clientId: 5 },
  { id: 22, plate: 'LMN4Y45', brand: 'Jeep', model: 'Compass', year: 2020, km: 52100, color: 'Preto', clientId: 9 },
  { id: 23, plate: 'OPQ5Z56', brand: 'Toyota', model: 'Yaris', year: 2021, km: 24600, color: 'Prata', clientId: 12 },
  { id: 24, plate: 'RST6A67', brand: 'Honda', model: 'HR-V', year: 2019, km: 73200, color: 'Branco', clientId: 16 },
]

// ---- Service orders -----------------------------------------------------

function svc(refId: number, qty = 1): OrderItem {
  const s = SERVICES.find((x) => x.id === refId)!
  return { id: 0, type: 'service', refId, name: s.name, price: s.price, qty }
}
function part(refId: number, qty = 1): OrderItem {
  const p = PARTS.find((x) => x.id === refId)!
  return { id: 0, type: 'part', refId, name: p.name, price: p.price, qty }
}

let itemSeq = 0
function withItems(items: OrderItem[]): OrderItem[] {
  return items.map((it) => ({ ...it, id: ++itemSeq }))
}
function sumItems(items: OrderItem[], labor: number): number {
  return Math.round(items.reduce((s, it) => s + it.price * it.qty, 0) + labor)
}

interface OrderSeed {
  id: number
  vehicleId: number
  mechanicId: number
  status: ServiceOrder['status']
  items: OrderItem[]
  labor: number
  km: number
  createdOffset: number
  dueOffset: number
  notes: string
}

const ORDER_SEEDS: OrderSeed[] = [
  { id: 1, vehicleId: 1, mechanicId: 6, status: 'entregue', items: [svc(2), part(1, 4), part(2)], labor: 0, km: 78400, createdOffset: -28, dueOffset: -27, notes: 'Revisão de rotina.' },
  { id: 2, vehicleId: 2, mechanicId: 2, status: 'entregue', items: [svc(3), part(5)], labor: 40, km: 45200, createdOffset: -25, dueOffset: -24, notes: '' },
  { id: 3, vehicleId: 3, mechanicId: 4, status: 'entregue', items: [svc(5)], labor: 0, km: 32100, createdOffset: -22, dueOffset: -22, notes: 'Carro puxando para a direita.' },
  { id: 4, vehicleId: 4, mechanicId: 1, status: 'entregue', items: [svc(1), part(1, 5), part(2), part(3), part(11, 4)], labor: 80, km: 96800, createdOffset: -20, dueOffset: -18, notes: 'Revisão dos 100 mil km.' },
  { id: 5, vehicleId: 5, mechanicId: 4, status: 'entregue', items: [svc(6), part(8, 2), part(9, 2)], labor: 60, km: 112300, createdOffset: -18, dueOffset: -16, notes: 'Suspensão batendo.' },
  { id: 6, vehicleId: 6, mechanicId: 3, status: 'entregue', items: [svc(7), svc(8), part(10)], labor: 0, km: 18700, createdOffset: -16, dueOffset: -16, notes: '' },
  { id: 7, vehicleId: 7, mechanicId: 6, status: 'entregue', items: [svc(2), part(1, 3), part(2)], labor: 0, km: 27400, createdOffset: -14, dueOffset: -14, notes: '' },
  { id: 8, vehicleId: 8, mechanicId: 2, status: 'entregue', items: [svc(4), part(7, 2), part(5), part(18)], labor: 50, km: 134500, createdOffset: -12, dueOffset: -11, notes: 'Freio rangendo.' },
  { id: 9, vehicleId: 9, mechanicId: 1, status: 'entregue', items: [svc(1), part(1, 5), part(2), part(20)], labor: 80, km: 54900, createdOffset: -10, dueOffset: -9, notes: '' },
  { id: 10, vehicleId: 10, mechanicId: 5, status: 'entregue', items: [svc(10), part(28), part(20)], labor: 0, km: 29800, createdOffset: -9, dueOffset: -9, notes: 'Ar não gela bem.' },
  { id: 11, vehicleId: 11, mechanicId: 6, status: 'entregue', items: [svc(2), part(1, 4), part(2)], labor: 0, km: 21300, createdOffset: -8, dueOffset: -8, notes: '' },
  { id: 12, vehicleId: 12, mechanicId: 3, status: 'entregue', items: [svc(8), part(10)], labor: 0, km: 67200, createdOffset: -7, dueOffset: -7, notes: 'Carro não dava partida.' },
  // --- recent / in-progress mix ---
  { id: 13, vehicleId: 13, mechanicId: 4, status: 'pronta', items: [svc(5), part(29, 2)], labor: 0, km: 48600, createdOffset: -3, dueOffset: 0, notes: 'Aguardando retirada.' },
  { id: 14, vehicleId: 14, mechanicId: 1, status: 'execucao', items: [svc(9), part(26), part(13)], labor: 400, km: 158900, createdOffset: -4, dueOffset: 2, notes: 'Retífica em andamento.' },
  { id: 15, vehicleId: 15, mechanicId: 6, status: 'execucao', items: [svc(1), part(1, 4), part(2), part(3)], labor: 80, km: 102400, createdOffset: -1, dueOffset: 1, notes: '' },
  { id: 16, vehicleId: 16, mechanicId: 5, status: 'aguardando_peca', items: [svc(7), part(23)], labor: 0, km: 33700, createdOffset: -2, dueOffset: 1, notes: 'Aguardando sensor de oxigênio.' },
  { id: 17, vehicleId: 17, mechanicId: 2, status: 'aguardando_peca', items: [svc(4), part(7, 2), part(6)], labor: 50, km: 71500, createdOffset: -2, dueOffset: 2, notes: 'Pastilha traseira em falta.' },
  { id: 18, vehicleId: 18, mechanicId: 4, status: 'aprovada', items: [svc(6), part(8, 2)], labor: 60, km: 89300, createdOffset: -1, dueOffset: 3, notes: 'Cliente aprovou orçamento.' },
  { id: 19, vehicleId: 19, mechanicId: 6, status: 'aprovada', items: [svc(2), part(1, 4), part(2)], labor: 0, km: 16400, createdOffset: 0, dueOffset: 1, notes: '' },
  { id: 20, vehicleId: 20, mechanicId: 3, status: 'orcamento', items: [svc(7), svc(8), part(24)], labor: 0, km: 64800, createdOffset: 0, dueOffset: 2, notes: 'Falha intermitente — aguardando aprovação.' },
  { id: 21, vehicleId: 21, mechanicId: 1, status: 'orcamento', items: [svc(1), part(1, 5), part(2), part(3), part(13)], labor: 80, km: 38900, createdOffset: 0, dueOffset: 3, notes: '' },
  { id: 22, vehicleId: 22, mechanicId: 2, status: 'orcamento', items: [svc(3), svc(5), part(5)], labor: 40, km: 52100, createdOffset: 0, dueOffset: 2, notes: '' },
  { id: 23, vehicleId: 23, mechanicId: 5, status: 'execucao', items: [svc(10), part(28), part(20)], labor: 0, km: 24600, createdOffset: 0, dueOffset: 0, notes: 'Higienização completa.' },
  { id: 24, vehicleId: 24, mechanicId: 4, status: 'pronta', items: [svc(5), part(30, 2), part(29, 2)], labor: 0, km: 73200, createdOffset: -1, dueOffset: 0, notes: '' },
]

export const SERVICE_ORDERS: ServiceOrder[] = ORDER_SEEDS.map((seed) => {
  const items = withItems(seed.items)
  const vehicle = VEHICLES.find((v) => v.id === seed.vehicleId)!
  return {
    id: seed.id,
    code: `OS-${String(seed.id).padStart(6, '0')}`,
    vehicleId: seed.vehicleId,
    clientId: vehicle.clientId,
    mechanicId: seed.mechanicId,
    status: seed.status,
    items,
    labor: seed.labor,
    total: sumItems(items, seed.labor),
    km: seed.km,
    createdAt: isoDate(seed.createdOffset),
    dueAt: isoDate(seed.dueOffset),
    notes: seed.notes,
  }
})

// ---- Appointments (agenda) ----------------------------------------------

interface ApptSeed {
  id: number
  vehicleId: number
  serviceId: number
  mechanicId: number
  dayOffset: number
  hour: number
  minute?: number
  status: Appointment['status']
  notes?: string
}

const APPT_SEEDS: ApptSeed[] = [
  { id: 1, vehicleId: 1, serviceId: 2, mechanicId: 6, dayOffset: 0, hour: 8, status: 'concluido' },
  { id: 2, vehicleId: 3, serviceId: 5, mechanicId: 4, dayOffset: 0, hour: 9, status: 'em_andamento' },
  { id: 3, vehicleId: 23, serviceId: 10, mechanicId: 5, dayOffset: 0, hour: 10, status: 'em_andamento' },
  { id: 4, vehicleId: 6, serviceId: 7, mechanicId: 3, dayOffset: 0, hour: 11, status: 'agendado' },
  { id: 5, vehicleId: 9, serviceId: 1, mechanicId: 1, dayOffset: 0, hour: 14, status: 'agendado' },
  { id: 6, vehicleId: 12, serviceId: 3, mechanicId: 2, dayOffset: 0, hour: 15, minute: 30, status: 'agendado' },
  { id: 7, vehicleId: 15, serviceId: 1, mechanicId: 6, dayOffset: 0, hour: 16, status: 'agendado' },
  { id: 8, vehicleId: 2, serviceId: 8, mechanicId: 3, dayOffset: 1, hour: 8, minute: 30, status: 'agendado' },
  { id: 9, vehicleId: 4, serviceId: 2, mechanicId: 6, dayOffset: 1, hour: 9, status: 'agendado' },
  { id: 10, vehicleId: 18, serviceId: 6, mechanicId: 4, dayOffset: 1, hour: 10, status: 'agendado' },
  { id: 11, vehicleId: 5, serviceId: 4, mechanicId: 2, dayOffset: 1, hour: 13, status: 'agendado' },
  { id: 12, vehicleId: 7, serviceId: 2, mechanicId: 6, dayOffset: 1, hour: 15, status: 'agendado' },
  { id: 13, vehicleId: 11, serviceId: 7, mechanicId: 3, dayOffset: 2, hour: 8, status: 'agendado' },
  { id: 14, vehicleId: 16, serviceId: 7, mechanicId: 5, dayOffset: 2, hour: 9, minute: 30, status: 'agendado' },
  { id: 15, vehicleId: 20, serviceId: 1, mechanicId: 1, dayOffset: 2, hour: 11, status: 'agendado' },
  { id: 16, vehicleId: 21, serviceId: 1, mechanicId: 1, dayOffset: 2, hour: 14, status: 'agendado' },
  { id: 17, vehicleId: 8, serviceId: 5, mechanicId: 4, dayOffset: 3, hour: 9, status: 'agendado' },
  { id: 18, vehicleId: 10, serviceId: 10, mechanicId: 5, dayOffset: 3, hour: 10, minute: 30, status: 'agendado' },
  { id: 19, vehicleId: 13, serviceId: 5, mechanicId: 4, dayOffset: -1, hour: 9, status: 'concluido' },
  { id: 20, vehicleId: 24, serviceId: 5, mechanicId: 4, dayOffset: -1, hour: 11, status: 'cancelado', notes: 'Cliente remarcou.' },
]

export const APPOINTMENTS: Appointment[] = APPT_SEEDS.map((seed) => {
  const vehicle = VEHICLES.find((v) => v.id === seed.vehicleId)!
  const service = SERVICES.find((s) => s.id === seed.serviceId)!
  return {
    id: seed.id,
    vehicleId: seed.vehicleId,
    clientId: vehicle.clientId,
    serviceId: seed.serviceId,
    mechanicId: seed.mechanicId,
    datetime: isoAt(seed.dayOffset, seed.hour, seed.minute ?? 0),
    duration: service.estimatedTime,
    status: seed.status,
    notes: seed.notes ?? '',
  }
})

// ---- Dashboard revenue series (last 14 days) ----------------------------

export const REVENUE_SERIES: SeriesPoint[] = (() => {
  const seedTotals = [1180, 940, 1620, 0, 2240, 1380, 760, 1990, 1450, 2100, 880, 1720, 2380, 1560]
  const points: SeriesPoint[] = []
  const now = new Date()
  for (let i = 13; i >= 0; i--) {
    const d = new Date(now)
    d.setDate(d.getDate() - i)
    const revenue = seedTotals[13 - i] ?? 0
    points.push({
      date: d.toISOString().slice(0, 10),
      revenue,
      orders: revenue === 0 ? 0 : Math.max(1, Math.round(revenue / 420)),
    })
  }
  return points
})()
