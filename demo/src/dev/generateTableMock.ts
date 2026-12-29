export type Names = {
    id: string;
    name: string;
    surname: string;
    lastName: string;
};

export const generateLargeMock = (count: number): Names[] => {
    const array: Names[] = [];

    if (!namesList.length) return [];

    for (let i = 1; i <= count; i++) {
        const randomIndex = Math.floor(Math.random() * namesList.length);
        const randomPerson = namesList[randomIndex];

        array.push({
            ...randomPerson,
            id: i.toString(),
        });
    }

    return array;
}

export const namesList: Names[] = [
    { id: "1", name: "Александр", surname: "Иванов", lastName: "Сергеевич" },
    { id: "2", name: "Михаил", surname: "Смирнов", lastName: "Александрович" },
    { id: "3", name: "Максим", surname: "Кузнецов", lastName: "Дмитриевич" },
    { id: "4", name: "Артём", surname: "Попов", lastName: "Алексеевич" },
    { id: "5", name: "Даниил", surname: "Васильев", lastName: "Андреевич" },
    { id: "6", name: "Иван", surname: "Петров", lastName: "Михайлович" },
    { id: "7", name: "Дмитрий", surname: "Соколов", lastName: "Николаевич" },
    { id: "8", name: "Кирилл", surname: "Михайлов", lastName: "Артёмович" },
    { id: "9", name: "Никита", surname: "Новиков", lastName: "Владимирович" },
    { id: "10", name: "Егор", surname: "Фёдоров", lastName: "Денисович" },
    { id: "11", name: "Матвей", surname: "Морозов", lastName: "Игоревич" },
    { id: "12", name: "Андрей", surname: "Волков", lastName: "Олегович" },
    { id: "13", name: "Илья", surname: "Алексеев", lastName: "Павлович" },
    { id: "14", name: "Алексей", surname: "Лебедев", lastName: "Романович" },
    { id: "15", name: "Роман", surname: "Семёнов", lastName: "Евгеньевич" },
    { id: "16", name: "Сергей", surname: "Егоров", lastName: "Антонович" },
    { id: "17", name: "Владислав", surname: "Павлов", lastName: "Викторович" },
    { id: "18", name: "Ярослав", surname: "Козлов", lastName: "Вадимович" },
    { id: "19", name: "Тимофей", surname: "Степанов", lastName: "Григорьевич" },
    { id: "20", name: "Арсений", surname: "Николаев", lastName: "Константинович" },
    { id: "21", name: "Денис", surname: "Орлов", lastName: "Максимович" },
    { id: "22", name: "Марк", surname: "Андреев", lastName: "Юрьевич" },
    { id: "23", name: "Павел", surname: "Макаров", lastName: "Витальевич" },
    { id: "24", name: "Константин", surname: "Никитин", lastName: "Станиславович" },
    { id: "25", name: "Евгений", surname: "Захаров", lastName: "Борисович" },
    { id: "26", name: "Николай", surname: "Зайцев", lastName: "Валентинович" },
    { id: "27", name: "Григорий", surname: "Соловьёв", lastName: "Геннадьевич" },
    { id: "28", name: "Владимир", surname: "Борисов", lastName: "Даниилович" },
    { id: "29", name: "Олег", surname: "Яковлев", lastName: "Леонидович" },
    { id: "30", name: "Глеб", surname: "Григорьев", lastName: "Валерьевич" },
    { id: "31", name: "Анна", surname: "Иванова", lastName: "Сергеевна" },
    { id: "32", name: "Мария", surname: "Смирнова", lastName: "Александровна" },
    { id: "33", name: "Елена", surname: "Кузнецова", lastName: "Дмитриевна" },
    { id: "34", name: "Дарья", surname: "Попова", lastName: "Алексеевна" },
    { id: "35", name: "Алина", surname: "Васильева", lastName: "Андреевна" },
    { id: "36", name: "Полина", surname: "Петрова", lastName: "Михайловна" },
    { id: "37", name: "Виктория", surname: "Соколова", lastName: "Николаевна" },
    { id: "38", name: "Екатерина", surname: "Михайлова", lastName: "Артёмовна" },
    { id: "39", name: "София", surname: "Новикова", lastName: "Владимировна" },
    { id: "40", name: "Алиса", surname: "Фёдорова", lastName: "Денисовна" },
    { id: "41", name: "Ксения", surname: "Морозова", lastName: "Игоревна" },
    { id: "42", name: "Анастасия", surname: "Волкова", lastName: "Олеговна" },
    { id: "43", name: "Вероника", surname: "Алексеева", lastName: "Павловна" },
    { id: "44", name: "Валерия", surname: "Лебедева", lastName: "Романовна" },
    { id: "45", name: "Александра", surname: "Семёнова", lastName: "Евгеньевна" },
    { id: "46", name: "Ульяна", surname: "Егорова", lastName: "Антоновна" },
    { id: "47", name: "Кристина", surname: "Павлова", lastName: "Викторовна" },
    { id: "48", name: "Ольга", surname: "Козлова", lastName: "Вадимовна" },
    { id: "49", name: "Татьяна", surname: "Степанова", lastName: "Григорьевна" },
    { id: "50", name: "Юлия", surname: "Николаева", lastName: "Константиновна" },
    { id: "51", name: "Ирина", surname: "Орлова", lastName: "Максимовна" },
    { id: "52", name: "Светлана", surname: "Андреева", lastName: "Юрьевна" },
    { id: "53", name: "Маргарита", surname: "Макарова", lastName: "Витальевна" },
    { id: "54", name: "Диана", surname: "Никитина", lastName: "Станиславовна" },
    { id: "55", name: "Надежда", surname: "Захарова", lastName: "Борисовна" },
    { id: "56", name: "Яна", surname: "Зайцева", lastName: "Валентиновна" },
    { id: "57", name: "Наталья", surname: "Соловьёва", lastName: "Геннадьевна" },
    { id: "58", name: "Елизавета", surname: "Борисова", lastName: "Данииловна" },
    { id: "59", name: "Милана", surname: "Яковлева", lastName: "Леонидовна" },
    { id: "60", name: "Ева", surname: "Григорьева", lastName: "Валерьевна" },
    { id: "61", name: "Лев", surname: "Романов", lastName: "Степанович" },
    { id: "62", name: "Степан", surname: "Воробьёв", lastName: "Анатольевич" },
    { id: "63", name: "Богдан", surname: "Сергеев", lastName: "Федорович" },
    { id: "64", name: "Леонид", surname: "Кузьмин", lastName: "Ярославович" },
    { id: "65", name: "Фёдор", surname: "Фролов", lastName: "Тимофеевич" },
    { id: "66", name: "Вадим", surname: "Александров", lastName: "Глебович" },
    { id: "67", name: "Антон", surname: "Дмитриев", lastName: "Ильич" },
    { id: "68", name: "Валерий", surname: "Королёв", lastName: "Егорович" },
    { id: "69", name: "Виктор", surname: "Гусев", lastName: "Матвеевич" },
    { id: "70", name: "Станислав", surname: "Киселёв", lastName: "Арсениевич" },
    { id: "71", name: "Марина", surname: "Романова", lastName: "Степановна" },
    { id: "72", name: "Алёна", surname: "Воробьёва", lastName: "Анатольевна" },
    { id: "73", name: "Кира", surname: "Сергеева", lastName: "Фёдоровна" },
    { id: "74", name: "Варвара", surname: "Кузьмина", lastName: "Ярославовна" },
    { id: "75", name: "Таисия", surname: "Фролова", lastName: "Тимофеевна" },
    { id: "76", name: "Любовь", surname: "Александрова", lastName: "Глебовна" },
    { id: "77", name: "Людмила", surname: "Дмитриева", lastName: "Ильинична" },
    { id: "78", name: "Олеся", surname: "Королёва", lastName: "Егоровна" },
    { id: "79", name: "Карина", surname: "Гусева", lastName: "Матвеевна" },
    { id: "80", name: "Элина", surname: "Киселёва", lastName: "Арсеньевна" },
    { id: "81", name: "Артур", surname: "Ильин", lastName: "Кириллович" },
    { id: "82", name: "Тимур", surname: "Максимов", lastName: "Маркович" },
    { id: "83", name: "Виталий", surname: "Поляков", lastName: "Львович" },
    { id: "84", name: "Георгий", surname: "Цветков", lastName: "Богданович" },
    { id: "85", name: "Семён", surname: "Данилов", lastName: "Тимурович" },
    { id: "86", name: "Эдуард", surname: "Жуков", lastName: "Артурович" },
    { id: "87", name: "Анатолий", surname: "Тарасов", lastName: "Филиппович" },
    { id: "88", name: "Руслан", surname: "Медведев", lastName: "Русланович" },
    { id: "89", name: "Борис", surname: "Белов", lastName: "Семёнович" },
    { id: "90", name: "Филипп", surname: "Комаров", lastName: "Эдуардович" },
    { id: "91", name: "Ангелина", surname: "Ильина", lastName: "Кирилловна" },
    { id: "92", name: "Майя", surname: "Максимова", lastName: "Марковна" },
    { id: "93", name: "Василиса", surname: "Полякова", lastName: "Львовна" },
    { id: "94", name: "Инна", surname: "Цветкова", lastName: "Богдановна" },
    { id: "95", name: "Злата", surname: "Данилова", lastName: "Тимуровна" },
    { id: "96", name: "Мирослава", surname: "Жукова", lastName: "Артуровна" },
    { id: "97", name: "Лилия", surname: "Тарасова", lastName: "Филипповна" },
    { id: "98", name: "Регина", surname: "Медведева", lastName: "Руслановна" },
    { id: "99", name: "Снежана", surname: "Белова", lastName: "Семёновна" },
    { id: "100", name: "Белла", surname: "Комарова", lastName: "Эдуардовна" }
];