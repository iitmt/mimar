// What the scripts write on the Arabic page. Names of rooms and objects are Arabic in data.json already.
export default {
  fix: ['إصلاح الملفات', 'رجع الأصل'],
  copy: ['نسخ', 'انتسخ'],
  mail: ['اضغط هنا', 'انتسخ الإيميل'],
  states: { gone: 'منشال', lock: 'مقفول', open: 'مفتوح', same: 'عادي' },
  shown: {
    v_policehub: 'مركز الشرطة',
    v_shop_247: 'بقالة 24/7',
    v_gun: 'محل أسلحة مع ميدان',
    v_bahama: 'نادي باهاما',
    v_hospital: 'المستشفى',
    v_franklinshouse: 'فيلا فرانكلين',
  },
  above: (room) => room + ' من فوق بدون سقف',
  size: ['م² و', 'غرض'],
  dot: (name, area, things) => `${name ? name + '، ' : ''}${area} م²، الأغراض ${things}`,
  kind: (name) => name,
  thing: (x) => x.name,
  room: ([, , id, name]) => (name === id ? '' : name),
};
