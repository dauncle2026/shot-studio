// name | description pair | optional action pair
const entries=rows=>rows.trim().split('\n').map(row=>{
 const [name,zh,en,action='',motion='']=row.split('|')
 return {name,text:[[zh,action],[en,motion]]}
})
export const subjects=entries(`
东方仙子|一位眉眼清冷的东方仙子，银白长发用白玉簪半挽。象牙白交领长裙外罩轻纱，袖口缀银线云纹，腰间垂下两条窄绸带，裙下是素白绣靴。|A celestial maiden with almond-shaped eyes wears her silver hair half up with a carved jade pin. She wears an ivory cross-collar gown with sheer sleeves embroidered in silver, a narrow silk sash and matching white boots.|她微微侧身，抬眼望向远处，发丝和衣袖随风轻扬。|She turns slightly and gazes into the distance as a breeze lifts her hair and sleeves.
江湖剑客|年轻剑客束着高马尾，藏青暗纹长衫外系宽皮带，窄袖收进护腕，黑色长裤扎在长靴里。|A young swordsman wears a high ponytail and a patterned navy tunic belted over black trousers tucked into tall boots. Leather bracers gather the sleeves.|他左手稳住腰间的剑鞘，右手握住剑柄。|He steadies the scabbard at his waist with one hand and grips the hilt with the other.
都市女性|一位短发东亚女性，齐耳黑发别在耳后，佩戴银耳环。修身黑色西装配直筒长裤和低跟皮鞋。|An East Asian woman with a sleek black bob tucked behind silver earrings wears a fitted black blazer, straight trousers and low leather heels.|她抬起下巴，目光越过镜头。|She lifts her chin and looks just past the camera.
荒野旅人|一位面容饱经风霜的中年男性，深棕短发，胡茬斑白。磨旧的棕色皮夹克搭配帆布长裤和系带登山靴。|A middle-aged traveler with cropped brown hair, graying stubble and weathered skin wears a worn leather jacket, canvas trousers and hiking boots.|他停下脚步，眯起眼眺望地平线。|He pauses and squints toward the horizon.
赤甲女将|一位高束黑发的古代女将军，朱红漆甲以铜钉相连，腰带下垂着层叠甲片，脚穿黑色战靴。|A female general with a high ponytail wears crimson lamellar armor joined with brass studs, overlapping skirt plates and black riding boots.|她挺肩站立，转头望向身后。|She squares her shoulders and turns to look back.
白发道人|一位清瘦的老道士，长须如雪，白发盘成高髻。灰麻道袍以布带束腰，脚穿素色布鞋。|An elderly Taoist sage with a snowy beard and a white topknot wears gray linen robes tied with a cloth sash and plain cloth shoes.|他负手而立，仰望天空。|He looks skyward with his hands clasped behind his back.
未来战士|一位银色短发的女战士，贴身复合战衣覆盖轻薄合金护片，关节露出黑色柔性织物，战靴与护胫连为一体。|A silver-haired fighter wears a fitted combat suit with brushed alloy plates, flexible black joints and integrated armored boots.|她略微压低重心，警觉地扫视四周。|She lowers her stance and scans her surroundings.
星际宇航员|一位黑色短发的宇航员，白色加压航天服带有金属颈环、织物手套和厚底靴，未戴头盔。|A short-haired astronaut wears a white pressure suit with an exposed metal neck ring, woven gloves and reinforced boots, helmet off.|他抬头凝视上方。|He raises his head and studies something overhead.
翡翠公爵夫人|一位栗色卷发的贵族女性，佩戴细金项链，翠绿丝绒长裙从收紧的腰线垂到地面。|A noblewoman with auburn curls wears a fine gold necklace and a floor-length emerald velvet gown with a fitted waist.|她轻轻提起裙摆，回眸沉思。|She gathers her skirt and glances back thoughtfully.
王国骑士|一位金发骑士，肩甲和胸甲带有细密刻纹，锁子甲从钢板接缝间露出，脚穿钢靴。|A blond knight wears engraved steel pauldrons, a fitted breastplate, chain mail at the joints and articulated steel boots.|他肃立不动，目光坚定。|He stands at attention with a steady gaze.
舞台歌手|一位留着自然卷发的黑人女歌手，金色亮片礼服勾勒出修长轮廓，搭配圆形耳饰和细跟鞋。|A Black singer with natural curls wears hoop earrings, a long gold sequin gown and slender heels.|她靠近复古麦克风，闭眼歌唱。|She leans into a vintage microphone and sings with her eyes closed.
青年学者|一位黑色短发的东亚青年，戴圆框眼镜，白棉衬衫的袖口挽起，搭配深色长裤和皮鞋。|A young East Asian scholar with short black hair and round glasses wears a white cotton shirt with rolled sleeves, dark trousers and leather shoes.|他若有所思地望向一侧。|He looks to one side, lost in thought.
北极狐|一只冬毛蓬松的北极狐，雪白绒毛衬出深色眼睛和小巧的黑鼻尖。|An arctic fox in a thick winter coat with dark eyes and a small black nose.|它竖起双耳，停步侧听。|It pauses with its ears pricked.
孟加拉虎|一头体格强健的孟加拉虎，琥珀色眼睛，橙色皮毛上布满黑色条纹，颊边长着白色长毛。|A muscular Bengal tiger with amber eyes, bold black stripes on orange fur and white cheek tufts.|它放低肩膀，缓慢向前踱步。|It stalks forward with its shoulders low.
白马|一匹体态修长的白马，银白长鬃沿颈侧垂落，短毛下可见肌肉起伏。|A lean white horse with a flowing silver mane and defined muscles under its short coat.|它抬起一只前蹄，鬃毛迎风扬起。|It lifts one foreleg as the wind catches its mane.
白头海雕|白头海雕有雪白的头羽、弯曲的金色喙和层叠的深棕色翼羽。|A bald eagle with white head feathers, a hooked golden beak and layered brown wings.|它收起双翼，转头凝视远方。|It folds its wings and looks into the distance.
机械腕表|黑色机械腕表，拉丝精钢表壳围住深色放射纹表盘，金色指针与立体时标呼应，表带由细密链节组成。|A brushed steel wristwatch with a black sunburst dial, fine gold hands, raised hour markers and a linked metal bracelet.
香水瓶|琥珀色香水装在厚底透明玻璃瓶中，倒角瓶肩折射出液体的金色，瓶口配黄铜圆盖。|Amber perfume in a heavy glass bottle with beveled shoulders, a thick clear base and a cylindrical brass cap.
头戴耳机|银色头戴耳机，弧形金属头梁与椭圆耳罩相连，内衬细腻黑色皮革。|Silver over-ear headphones with an arched metal band, oval ear cups and soft black leather cushions.
复古相机|一台机械胶片相机，黑色荔枝纹蒙皮配银色顶盖，镜头带有刻度对焦环与多层镀膜玻璃。|A mechanical film camera with black pebbled leather, a silver top plate, an engraved focusing ring and coated glass optics.
东方殿宇|一座宏伟的中式殿宇立于汉白玉高台之上，朱红巨柱托起彩绘斗拱与层叠的金色琉璃瓦檐。石阶沿中轴升向雕花木门，两侧石栏刻有卷云纹。|A monumental Chinese temple rises on a white marble terrace. Vermilion columns support painted brackets and layered eaves of golden glazed tiles. A broad central staircase leads between carved stone balustrades to ornate wooden doors.
现代别墅|一座横向伸展的现代别墅，清水混凝土楼板悬挑于落地玻璃幕墙上方，深色木格栅围合内院。|A low modern villa with cantilevered concrete slabs, full-height glazing and dark timber screens enclosing a courtyard.
哥特教堂|一座古老的石砌哥特教堂，双塔尖顶夹着巨大的玫瑰窗，拱门层层内收，飞扶壁沿两侧延伸。|An ancient Gothic cathedral of pale stone with twin spires, a rose window, deeply recessed portals and flying buttresses.
未来高塔|弧形玻璃高塔由数个错落的体块组成，银色竖向肋条贯穿立面，空中连廊横跨塔身。|A futuristic tower of curved glass volumes with vertical silver fins and suspended skybridges.
银色跑车|低趴的银色跑车，楔形车身、流线车顶、宽轮拱和深色合金轮毂。|A low silver sports car with a wedge-shaped body, a swept roof, flared arches and dark alloy wheels.|车辆静止，前轮略向外转。|The car is parked with its front wheels turned slightly out.
黑色机车|黑色街车搭载裸露的金属发动机，短尾座下露出粗大的后轮，前方是圆形头灯。|A black street motorcycle with an exposed engine, a short saddle, a broad rear tire and a round headlamp.|车身靠侧撑微倾。|It rests at an angle on its side stand.
蒸汽机车|深红色蒸汽机车，铆接锅炉、黄铜管线和巨大的黑色辐条轮。|A deep red steam locomotive with a riveted boiler, brass pipes and massive spoked wheels.|驱动连杆往复运动，烟囱喷出白汽。|Its connecting rods cycle as steam pours from the chimney.
星际飞船|珍珠白飞船有流线型钛合金外壳，短翼下嵌着一对蓝色离子引擎。|A pearl-white spacecraft with a streamlined titanium hull and twin ion engines beneath swept wings.|飞船悬停，引擎泛起微光。|It hovers with its engines glowing faintly.
`)
export const scenes=entries(`
云海峰林|层叠的喀斯特峰林从流动的晨雾中升起，近处的松枝伸向山谷，远山渐隐在天际。|Karst peaks rise in layers through drifting morning mist. Pine branches reach over the valley as distant ridges fade into the sky.
雪山湖畔|雪峰倒映在澄澈的蓝绿色湖面上，冷杉沿岸生长，碎石浅滩伸入水中。|Snow peaks reflect in a turquoise alpine lake bordered by dark firs and a shallow gravel shore.
雨夜街巷|雨后的狭窄街巷，两侧店铺亮着霓虹灯，湿润路面倒映灯牌的红光，蒸汽从巷尾升起。|A narrow city alley after rain, with neon storefronts reflected in wet pavement and steam rising at the far end.
海岸小镇|赭色小城沿海岸山坡层层展开，赤陶屋顶与石阶小巷一直延伸到蓝色海湾。|Ochre houses and terracotta roofs cascade down a Mediterranean hillside, with stone lanes leading to a blue bay.
胡桃木书房|深色胡桃木书架直抵拱顶，高窗旁摆着书桌，成排旧书间浮着细尘。|Floor-to-ceiling walnut shelves filled with old books surround a desk beneath tall arched windows. Dust hangs in the air.
混凝土展厅|空旷的清水混凝土展厅里，雕塑般的楼梯通向二层，顶部一条狭长天窗贯穿空间。|An empty concrete gallery with a sculptural staircase rising beneath a long skylight.
江南庭院|粉墙黛瓦围合出江南庭院，月洞门框住池塘，红枫枝叶从墙头垂下。|A moon gate frames a koi pond in a Jiangnan courtyard with white walls, black tiled roofs and overhanging red maples.
宫城长阶|层层石阶穿过开阔的宫城广场，两侧朱墙沿中轴展开，金色屋脊在远处交叠。|Wide stone steps cross an imperial courtyard between vermilion walls. Golden rooflines overlap beyond the square.
云上仙宫|云海上漂浮着数座仙山，玉石长桥串起金顶宫阙，瀑布从山崖坠入云层。|Jade bridges link gilded palaces on floating mountains above a sea of clouds. Waterfalls disappear into the mist below.
幽蓝秘林|古树交错的深林中，发光菌群沿溪流蔓延，林下笼罩着一层幽蓝薄雾。|Bioluminescent mushrooms line a stream beneath giant twisting trees in a forest veiled in blue mist.
星舰观景舱|星舰的弧形舷窗外悬着一颗弯月般的行星，地板上的引导灯沿环形走道延伸。|A crescent planet hangs beyond the panoramic windows of a starship lounge. Guide lights trace a circular walkway.
赤星前哨|铁锈红色荒漠中废弃的金属前哨站被风沙掩埋，卫星天线指向双月升起的天空。|An abandoned outpost lies half buried in rust-red desert sand, its satellite arrays pointing toward two rising moons.
`)
