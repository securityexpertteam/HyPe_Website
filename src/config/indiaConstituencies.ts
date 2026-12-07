export type ConstituencyType = "lok_sabha" | "assembly";

type ConstituencyGroup = {
  state: string;
  type: ConstituencyType;
  names: string[];
};

const constituencyGroups: ConstituencyGroup[] = [
  { state: "Andaman and Nicobar Islands", type: "lok_sabha", names: ["Andaman and Nicobar Islands"] },
  { state: "Andhra Pradesh", type: "lok_sabha", names: ["Amalapuram", "Anakapalli", "Anantapur", "Araku", "Bapatla", "Chittoor", "Eluru", "Guntur", "Hindupur", "Kadapa", "Kakinada", "Kurnool", "Machilipatnam", "Nandyal", "Narasaraopet", "Nellore", "Ongole", "Rajahmundry", "Srikakulam", "Tirupati", "Vijayawada", "Visakhapatnam"] },
  { state: "Andhra Pradesh", type: "assembly", names: ["Anantapur Urban", "Gajuwaka", "Gudivada", "Guntur East", "Hindupur", "Kuppam", "Mangalagiri", "Nellore City", "Pithapuram", "Pulivendula", "Tirupati", "Vijayawada Central", "Visakhapatnam East"] },
  { state: "Arunachal Pradesh", type: "lok_sabha", names: ["Arunachal East", "Arunachal West"] },
  { state: "Arunachal Pradesh", type: "assembly", names: ["Itanagar", "Naharlagun", "Pasighat East", "Tawang", "Ziro-Hapoli"] },
  { state: "Assam", type: "lok_sabha", names: ["Dibrugarh", "Gauhati", "Jorhat", "Kaliabor", "Karimganj", "Kokrajhar", "Lakhimpur", "Silchar", "Tezpur"] },
  { state: "Assam", type: "assembly", names: ["Dispur", "Guwahati East", "Guwahati West", "Jorhat", "Silchar", "Tinsukia"] },
  { state: "Bihar", type: "lok_sabha", names: ["Begusarai", "Bhagalpur", "Darbhanga", "Gaya", "Hajipur", "Madhubani", "Munger", "Muzaffarpur", "Nalanda", "Patna Sahib", "Pataliputra", "Samastipur", "Saran"] },
  { state: "Bihar", type: "assembly", names: ["Bankipur", "Begusarai", "Digha", "Hajipur", "Mokama", "Raghopur", "Vaishali"] },
  { state: "Chandigarh", type: "lok_sabha", names: ["Chandigarh"] },
  { state: "Chhattisgarh", type: "lok_sabha", names: ["Bastar", "Bilaspur", "Durg", "Janjgir-Champa", "Korba", "Raigarh", "Raipur"] },
  { state: "Chhattisgarh", type: "assembly", names: ["Dharamjaigarh", "Raipur City South", "Raipur City West", "Rajnandgaon", "South Bastar Dantewada"] },
  { state: "Dadra and Nagar Haveli and Daman and Diu", type: "lok_sabha", names: ["Dadra and Nagar Haveli", "Daman and Diu"] },
  { state: "Delhi", type: "lok_sabha", names: ["Chandni Chowk", "East Delhi", "New Delhi", "North East Delhi", "North West Delhi", "South Delhi", "West Delhi"] },
  { state: "Delhi", type: "assembly", names: ["Dwarka", "Kalkaji", "Karol Bagh", "New Delhi", "Okhla", "Patparganj", "Rohini", "Shakur Basti"] },
  { state: "Goa", type: "lok_sabha", names: ["North Goa", "South Goa"] },
  { state: "Goa", type: "assembly", names: ["Benaulim", "Margao", "Panaji", "Ponda", "Vasco da Gama"] },
  { state: "Gujarat", type: "lok_sabha", names: ["Ahmedabad East", "Ahmedabad West", "Banaskantha", "Bhavnagar", "Gandhinagar", "Jamnagar", "Kachchh", "Rajkot", "Surat", "Vadodara"] },
  { state: "Gujarat", type: "assembly", names: ["Ellis Bridge", "Ghatlodia", "Jamnagar North", "Maninagar", "Rajkot West", "Surat West", "Vadodara City"] },
  { state: "Haryana", type: "lok_sabha", names: ["Ambala", "Bhiwani-Mahendragarh", "Faridabad", "Gurgaon", "Hisar", "Karnal", "Kurukshetra", "Rohtak", "Sonipat"] },
  { state: "Haryana", type: "assembly", names: ["Adampur", "Badli", "Gharaunda", "Julana", "Karnal", "Ladwa", "Uchana Kalan"] },
  { state: "Himachal Pradesh", type: "lok_sabha", names: ["Hamirpur", "Kangra", "Mandi", "Shimla"] },
  { state: "Himachal Pradesh", type: "assembly", names: ["Dharamshala", "Hamirpur", "Mandi", "Shimla Urban"] },
  { state: "Jammu and Kashmir", type: "lok_sabha", names: ["Anantnag-Rajouri", "Baramulla", "Jammu", "Srinagar", "Udhampur"] },
  { state: "Jammu and Kashmir", type: "assembly", names: ["Gandhi Nagar", "Jammu East", "Jammu West", "Srinagar Central", "Srinagar North"] },
  { state: "Jharkhand", type: "lok_sabha", names: ["Chatra", "Dhanbad", "Dumka", "Godda", "Hazaribagh", "Jamshedpur", "Ranchi"] },
  { state: "Jharkhand", type: "assembly", names: ["Dhanbad", "Jamshedpur East", "Jamshedpur West", "Ranchi", "Seraikella"] },
  { state: "Karnataka", type: "lok_sabha", names: ["Bangalore Central", "Bangalore North", "Bangalore Rural", "Bangalore South", "Belgaum", "Dharwad", "Mangalore", "Mysore", "Udupi Chikmagalur"] },
  { state: "Karnataka", type: "assembly", names: ["Bangalore South", "Chamundeshwari", "Channapatna", "Hubli-Dharwad Central", "Malleswaram", "Shikaripura", "Varuna"] },
  { state: "Kerala", type: "lok_sabha", names: ["Alappuzha", "Attingal", "Ernakulam", "Kannur", "Kasaragod", "Kollam", "Kozhikode", "Palakkad", "Thrissur", "Thiruvananthapuram", "Wayanad"] },
  { state: "Kerala", type: "assembly", names: ["Dharmadam", "Nemom", "Palakkad", "Peravoor", "Puthuppally", "Thrissur"] },
  { state: "Ladakh", type: "lok_sabha", names: ["Ladakh"] },
  { state: "Lakshadweep", type: "lok_sabha", names: ["Lakshadweep"] },
  { state: "Madhya Pradesh", type: "lok_sabha", names: ["Bhopal", "Chhindwara", "Guna", "Gwalior", "Indore", "Jabalpur", "Sagar", "Ujjain", "Vidisha"] },
  { state: "Madhya Pradesh", type: "assembly", names: ["Bhopal South-West", "Gwalior", "Indore-1", "Jabalpur West", "Raghogarh", "Shivpuri", "Ujjain South"] },
  { state: "Maharashtra", type: "lok_sabha", names: ["Aurangabad", "Baramati", "Kolhapur", "Mumbai North", "Mumbai North Central", "Mumbai North East", "Mumbai North West", "Mumbai South", "Mumbai South Central", "Nagpur", "Nashik", "Pune", "Raigad", "Thane"] },
  { state: "Maharashtra", type: "assembly", names: ["Baramati", "Chinchwad", "Kolhapur North", "Mankhurd Shivaji Nagar", "Nagpur South West", "Shivadi", "Worli"] },
  { state: "Manipur", type: "lok_sabha", names: ["Inner Manipur", "Outer Manipur"] },
  { state: "Manipur", type: "assembly", names: ["Keishamthong", "Sagolband", "Thangmeiband", "Thoubal"] },
  { state: "Meghalaya", type: "lok_sabha", names: ["Shillong", "Tura"] },
  { state: "Meghalaya", type: "assembly", names: ["Mawlai", "Nongpoh", "North Tura", "South Tura"] },
  { state: "Mizoram", type: "lok_sabha", names: ["Mizoram"] },
  { state: "Mizoram", type: "assembly", names: ["Aizawl East-I", "Aizawl North-I", "Aizawl South-I", "Serchhip"] },
  { state: "Nagaland", type: "lok_sabha", names: ["Nagaland"] },
  { state: "Nagaland", type: "assembly", names: ["Dimapur-I", "Kohima Town", "Mokokchung Town"] },
  { state: "Odisha", type: "lok_sabha", names: ["Bhubaneswar", "Cuttack", "Puri", "Sambalpur", "Berhampur", "Kendrapara"] },
  { state: "Odisha", type: "assembly", names: ["Bhubaneswar Central", "Bhubaneswar North", "Cuttack-Barabati", "Hinjili", "Kantabanji", "Patkura"] },
  { state: "Puducherry", type: "lok_sabha", names: ["Puducherry"] },
  { state: "Puducherry", type: "assembly", names: ["Oupalam", "Puducherry", "Thattanchavady", "Yanam"] },
  { state: "Punjab", type: "lok_sabha", names: ["Amritsar", "Anandpur Sahib", "Bathinda", "Gurdaspur", "Jalandhar", "Ludhiana", "Patiala"] },
  { state: "Punjab", type: "assembly", names: ["Amritsar East", "Jalandhar Central", "Ludhiana Central", "Patiala Urban", "Sangrur"] },
  { state: "Rajasthan", type: "lok_sabha", names: ["Ajmer", "Alwar", "Bikaner", "Jaipur", "Jaipur Rural", "Jodhpur", "Kota", "Udaipur"] },
  { state: "Rajasthan", type: "assembly", names: ["Hawa Mahal", "Jhotwara", "Ladpura", "Sardarpura", "Tonk"] },
  { state: "Sikkim", type: "lok_sabha", names: ["Sikkim"] },
  { state: "Sikkim", type: "assembly", names: ["Gangtok", "Namchi-Singhithang", "Upper Burtuk"] },
  { state: "Tamil Nadu", type: "lok_sabha", names: ["Chennai Central", "Chennai North", "Chennai South", "Coimbatore", "Madurai", "Nilgiris", "Sriperumbudur", "Thanjavur", "Tiruchirappalli", "Tirunelveli", "Vellore"] },
  { state: "Tamil Nadu", type: "assembly", names: ["Chepauk-Thiruvallikeni", "Coimbatore South", "Kolathur", "Edappadi", "Tiruchirappalli East", "Tirunelveli"] },
  { state: "Telangana", type: "lok_sabha", names: ["Hyderabad", "Karimnagar", "Khammam", "Malkajgiri", "Secunderabad", "Warangal"] },
  { state: "Telangana", type: "assembly", names: ["Gajwel", "Jubilee Hills", "Kamareddy", "Khairatabad", "Siddipet", "Siricilla"] },
  { state: "Tripura", type: "lok_sabha", names: ["Tripura East", "Tripura West"] },
  { state: "Tripura", type: "assembly", names: ["Agartala", "Bordowali", "Dhanpur", "Town Bordowali"] },
  { state: "Uttar Pradesh", type: "lok_sabha", names: ["Agra", "Amethi", "Ayodhya", "Gautam Buddha Nagar", "Ghaziabad", "Gorakhpur", "Kannauj", "Kanpur", "Lucknow", "Mathura", "Meerut", "Prayagraj", "Rae Bareli", "Varanasi"] },
  { state: "Uttar Pradesh", type: "assembly", names: ["Amethi", "Ayodhya", "Gorakhpur Urban", "Lucknow East", "Mathura", "Noida", "Sahibabad", "Varanasi Cantt"] },
  { state: "Uttarakhand", type: "lok_sabha", names: ["Almora", "Garhwal", "Haridwar", "Nainital-Udhamsingh Nagar", "Tehri Garhwal"] },
  { state: "Uttarakhand", type: "assembly", names: ["Dehradun Cantt", "Gangotri", "Haridwar", "Khatima", "Lalkuan"] },
  { state: "West Bengal", type: "lok_sabha", names: ["Asansol", "Baharampur", "Darjeeling", "Diamond Harbour", "Howrah", "Jadavpur", "Kolkata Dakshin", "Kolkata Uttar", "Krishnanagar", "Medinipur"] },
  { state: "West Bengal", type: "assembly", names: ["Ballygunge", "Bhabanipur", "Kharagpur Sadar", "Nandigram", "Singur", "Tollygunge"] },
];

export const INDIA_CONSTITUENCY_STATES = Array.from(
  new Set(constituencyGroups.map((group) => group.state))
).sort((left, right) => left.localeCompare(right));

export const getIndiaConstituencyOptions = (state: string, type?: ConstituencyType) =>
  constituencyGroups
    .filter((group) => group.state === state && (!type || group.type === type))
    .flatMap((group) =>
      group.names.map((name) => ({
        name,
        state: group.state,
        type: group.type,
      }))
    )
    .sort((left, right) => left.name.localeCompare(right.name));
