const r = String.raw
export type Code = { title: string; full: boolean; code: string; why: string; keys: string; expect: string }
export type Lab = { n: string; name: string; desc: string; sum: string; goals: string[]; fns: [string, string][]; codes: Code[]; use: string; bad: string[]; exam: string[]; trick: string; formulas?: string[] }
const c = (title: string, full: boolean, code: string, why: string, keys: string, expect: string): Code => ({ title, full, code, why, keys, expect })
export const labs: Lab[] = [
{ n:'02', name:'Processes', desc:'تشغيل البرامج ومراقبتها وقفلها', sum:'الـ Process برنامج شغال دلوقتي، والـ OS بيديله PID.',
goals:['تشغّل Process من C#','تعرض العمليات وبياناتها','تنهي عملية انت اللي شغلتها'],
fns:[['Get-ComputerInfo | Select-Object WindowsProductName, OsArchitecture','اسم الويندوز والمعمارية (PowerShell)'],['Get-Process | Select-Object Name, Id, CPU, WorkingSet64','العمليات بالاسم و PID ووقت الـ CPU والرام'],['Process.Start("notepad.exe")','يشغل البرنامج ويرجع Process object'],['ProcessStartInfo','اسم الملف والـ arguments وخيارات التشغيل'],['Process.GetProcesses()','Array بكل العمليات الشغالة'],['Process.GetProcessesByName("notepad")','بحث بالاسم من غير .exe'],['Process.GetCurrentProcess()','عملية برنامجك نفسه'],['p.Id / p.ProcessName','رقم العملية واسمها'],['p.WorkingSet64','الرام المستخدمة حالياً بالبايت'],['p.TotalProcessorTime','وقت الـ CPU المستهلك لحد دلوقتي'],['process.Kill()','يطلب من الـ OS إنهاءها فوراً']],
codes:[
c('A: Start a process',true,r`using System;
using System.Diagnostics;

Process process = Process.Start("notepad.exe");
Console.WriteLine("Process Started");
Console.WriteLine("Name: " + process.ProcessName);
Console.WriteLine("PID: " + process.Id);`,'تفتح Notepad من برنامجك.','Start بيرجع object تقرا منه الاسم والـ PID.','Notepad يفتح ويتطبع اسمه و PID بيختلف كل مرة.'),
c('B: Start with arguments',false,r`ProcessStartInfo info = new ProcessStartInfo
{
    FileName = "notepad.exe",
    Arguments = @"C:\Temp\notes.txt",
    UseShellExecute = true
};
Process process = Process.Start(info);`,'تشغل برنامج وتديله ملف يفتحه.','FileName البرنامج، Arguments الملف، و @ عشان الـ backslash.','Notepad يفتح الملف، ولو مش موجود ممكن يسألك تعمله.'),
c('C: List running processes',false,r`Process[] processes = Process.GetProcesses();

foreach (Process p in processes)
{
    Console.WriteLine($"PID: {p.Id} | Name: {p.ProcessName}");
}`,'زي Task Manager صغير.','GetProcesses بيرجع array ونلف عليها.','قائمة بتختلف حسب الجهاز واللحظة.'),
c('D: Current process info',false,r`Process p = Process.GetCurrentProcess();

Console.WriteLine("Process: " + p.ProcessName);
Console.WriteLine("PID: " + p.Id);

double memoryMB = p.WorkingSet64 / (1024.0 * 1024.0);
Console.WriteLine($"Memory: {memoryMB:F2} MB");
Console.WriteLine("CPU Time: " + p.TotalProcessorTime);`,'برنامجك يعرض بياناته.','القسمة على 1024.0 مرتين تحول Bytes لـ MB، و F2 رقمين عشريين.','قيم بتختلف من تشغيلة للتانية.'),
c('E: Terminate a process',false,r`Process process = Process.Start("notepad.exe");
Console.WriteLine("PID: " + process.Id);

Console.WriteLine("Press ENTER to terminate Notepad...");
Console.ReadLine();

process.Kill();
Console.WriteLine("Process terminated.");`,'تقفل عملية انت فتحتها.','ReadLine بيستنى Enter وبعدين Kill.','Notepad يتقفل بعد Enter. على Windows 11 ممكن سلوك Notepad يختلف.')],
use:'Task managers و launchers و automation.', bad:['تكتب .exe جوه GetProcessesByName','Kill لعملية مش بتاعتك (ممكن تضيع بيانات)','تفترض إن الـ PID ثابت'], exam:['B و C و D و E أجزاء محتاجة using System و System.Diagnostics'], trick:'Start يولّع، Get يشوف، Kill يطفي.' },
{ n:'03', name:'Threads', desc:'كذا مهمة جوه نفس العملية', sum:'الـ Thread وحدة تنفيذ جوه الـ Process.',
goals:['تعمل Thread وتشغله','تستنى الـ Threads بـ Join','تقرا بيانات الـ Thread'],
fns:[['new Thread(Method)','يجهز العامل بس لسه ما بدأش'],['t.Start()','شغّل العامل'],['Thread.Sleep(ms)','ادّي الـ Thread الحالي بريك'],['t.Join()','استنى العامل يخلص'],['Thread.CurrentThread','اللي بينفذ دلوقتي'],['t.ManagedThreadId','رقمه'],['t.Name','اسمه (get/set)'],['t.ThreadState','حالته'],['t.IsBackground','هل background'],['t.Priority','أولوية الجدولة'],['Process.GetCurrentProcess().Threads.Count','عدد الـ Threads في العملية']],
codes:[
c('A: Create and start a thread',false,r`using System;
using System.Threading;

static void PrintNumbers()
{
    for (int i = 1; i <= 5; i++)
    {
        Console.WriteLine("Worker: " + i);
        Thread.Sleep(500);
    }
}

static void Main()
{
    Thread t = new Thread(PrintNumbers);
    t.Start();
    Console.WriteLine("Main thread continues...");
}`,'Main والعامل يشتغلوا مع بعض.','Start مش بيستنى. الدوال لازم تتحط جوه class Program.','الترتيب بين Main و Worker مش مضمون.'),
c('B: Join multiple threads',false,r`using System;
using System.Threading;

static void Worker()
{
    Console.WriteLine(Thread.CurrentThread.Name + " is working");
    Thread.Sleep(1000);
    Console.WriteLine(Thread.CurrentThread.Name + " finished");
}

static void Main()
{
    Thread t1 = new Thread(Worker);
    Thread t2 = new Thread(Worker);
    Thread t3 = new Thread(Worker);

    t1.Name = "Worker-1";
    t2.Name = "Worker-2";
    t3.Name = "Worker-3";

    t1.Start();
    t2.Start();
    t3.Start();

    t1.Join();
    t2.Join();
    t3.Join();

    Console.WriteLine("All done");
}`,'تضمن إن الكل خلص قبل ما تكمل.','Start للكل الأول وبعدين Join. محتاج class حواليه.','ترتيب العمال متغير، و All done آخر سطر دايماً.')],
use:'تحميل ملفات من غير ما الواجهة تقف.', bad:['Join بعد كل Start على طول فيبقوا بالدور','تنسى Start','تفترض ترتيب طباعة ثابت'], exam:['Sleep بتوقف الـ Thread الحالي بس'], trick:'Start شغّل، Sleep بريك، Join استناه.' },
{ n:'04', name:'File Operations', desc:'كتابة وإضافة وقراءة الملفات', sum:'Write يمسح ويكتب، Append يزود، Read يقرا.',
goals:['تكتب وتزود على ملف','تقرا الملف كله أو سطر سطر'],
fns:[['using System.IO;','يفعّل كلاس File'],['File.WriteAllLines(path, array)','إنشاء/استبدال، كل عنصر سطر'],['File.AppendAllLines(path, array)','يزود سطور في الآخر'],['File.WriteAllText(path, text)','إنشاء/استبدال بنص واحد'],['File.AppendAllText(path, text)','يزود نص من غير سطر جديد تلقائي'],['File.ReadAllText(path)','الملف كله string'],['File.ReadAllLines(path)','string[] كل سطر عنصر']],
codes:[
c('A: Write and append lines',true,r`using System;
using System.IO;

string path = "students.txt";
string[] students = { "Ali", "Mona", "Omar", "Sara" };
File.WriteAllLines(path, students);

string[] new_students = { "Ahmed", "Aya" };
File.AppendAllLines(path, new_students);`,'تسجل قائمة وتزود عليها.','Write الأول وبعدين Append.','students.txt فيه 6 أسماء، ومفيش طباعة.'),
c('B: Write and append text',false,r`string path = "info.txt";
string text = "Hello Students!\nThis is our programming class.";
File.WriteAllText(path, text);

string new_text = "\nThat's section 1";
File.AppendAllText(path, new_text);`,'تكتب نص وتكمل عليه.','الـ \\n هو اللي بيبدأ سطر جديد.','info.txt فيه 3 سطور.'),
c('C: Read whole file',false,r`string path = "sec3.txt";
string content = File.ReadAllText(path);
Console.WriteLine(content);`,'قراءة مرة واحدة.','النتيجة string واحد.','يطبع محتوى الملف، ولو مش موجود FileNotFoundException.'),
c('D: Read line by line',false,r`string path = "sec3.txt";
string[] lines = File.ReadAllLines(path);
foreach (string line in lines)
{
    Console.WriteLine(line);
}`,'تتعامل مع كل سطر لوحده.','foreach على الـ array.','كل سطر يتطبع بالترتيب.')],
use:'Logs وحفظ الإعدادات.', bad:['تستخدم Write وانت عايز Append','تنسى \\n','مسار غلط'], exam:['المسار النسبي غالباً بيبدأ من working directory'], trick:'Write سبورة اتمسحت، Append سطر تحت القديم.' },
{ n:'05', name:'CPU Scheduling (FCFS)', desc:'اللي ييجي الأول يتخدم الأول', sum:'FCFS بينفذ بترتيب الوصول.',
goals:['ترتب بالـ Arrival','تحسب ST و CT و TAT و WT','تحسب CPU Utilization'],
fns:[['AT / BT','وقت الوصول / وقت التنفيذ المطلوب'],['ST / CT','وقت البداية / النهاية'],['TAT / WT','وقت الدوران / الانتظار'],['OrderBy(j => j.Arrival)','ترتيب بالوصول'],['Average(...)','المتوسط'],['Sum(...)','مجموع الـ Burst'],['Max(...)','أكبر Completion']],
formulas:['ST = max(Current Time, AT)','CT = ST + BT','TAT = CT − AT','WT = TAT − BT = ST − AT','Utilization = (Busy ÷ Total) × 100'],
codes:[
c('A: Job structure and data',false,r`class Job
{
    public string Name;
    public int Arrival, Burst;
    public int Start, Completion, Turnaround, Waiting;
}

Job[] jobs =
{
    new Job { Name = "P1", Arrival = 0, Burst = 5 },
    new Job { Name = "P2", Arrival = 1, Burst = 3 },
    new Job { Name = "P3", Arrival = 2, Burst = 8 },
    new Job { Name = "P4", Arrival = 3, Burst = 6 }
};`,'تعريف العمليات وبياناتها.','Name و Arrival و Burst مدخلات والباقي بيتحسب.','مفيش طباعة.'),
c('B: Sort by arrival',false,r`jobs = jobs.OrderBy(j => j.Arrival).ToArray();`,'أساس FCFS.','محتاج using System.Linq.','jobs مترتبة بالوصول.'),
c('C: Calculate times',false,r`int time = 0;
foreach (Job j in jobs)
{
    if (time < j.Arrival)
        time = j.Arrival;

    j.Start = time;
    j.Completion = time + j.Burst;
    j.Turnaround = j.Completion - j.Arrival;
    j.Waiting = j.Turnaround - j.Burst;
    time = j.Completion;
}`,'محاكاة ساعة الـ CPU.','الـ if بيعالج الـ idle time.','CT = 5, 8, 16, 22.'),
c('D: Results and averages',false,r`Console.WriteLine("PID | AT | BT | CT | TAT | WT");
foreach (Job j in jobs)
{
    Console.WriteLine($"{j.Name,-3} | {j.Arrival,2} | {j.Burst,2} | " +
        $"{j.Completion,2} | {j.Turnaround,3} | {j.Waiting,2}");
}

Console.WriteLine($"Average TAT = {jobs.Average(j => j.Turnaround):F2}");
Console.WriteLine($"Average WT  = {jobs.Average(j => j.Waiting):F2}");

int busy = jobs.Sum(j => j.Burst);
int total = jobs.Max(j => j.Completion);
Console.WriteLine($"CPU Utilization = {100.0 * busy / total:F2} %");`,'طباعة الجدول والمتوسطات.','100.0 عشان القسمة تبقى عشرية.','Average TAT = 11.25، WT = 5.75، Utilization = 100%.')],
use:'طوابير الطباعة والمهام.', bad:['تنسى الـ idle time','تنسى الترتيب','تخلط TAT و WT'], exam:['لو CPU فاضي الساعة تنط لوصول العملية الجاية'], trick:'طابور العيش: اللي جه الأول ياخد الأول.' },
{ n:'06', name:'Semaphore', desc:'تنظيم الدخول على مورد مشترك', sum:'Wait يطلب الدخول و Signal يسيب المكان.',
goals:['تفهم Critical Section','تستخدم Wait و Signal','تعرف حدود التنفيذ التعليمي'],
fns:[['class MySemaphore','الكلاس البسيط بتاع اللاب'],['int s = 1;','المكان متاح'],['Wait()','يستنى طول ما s = 0 وبعدين يخليها 0'],['Signal()','يرجعها 1'],['s1.Wait()','قبل الـ critical section'],['s1.Signal()','بعد تعديل المتغير'],['Thread.Sleep(1000)','بريك ثانية'],['Counting Semaphore','رقم ≥ 0: S=3 يعني 3 طابعات فاضية']],
codes:[
c('A: MySemaphore and shared data',false,r`using System;
using System.Threading;

class MySemaphore
{
    int s = 1;

    public void Wait()
    {
        while (s == 0)
            ;
        s = 0;
    }

    public void Signal()
    {
        s = 1;
    }
}

static MySemaphore s1 = new MySemaphore();
static int x = 0;`,'قفل بسيط للمتغير x.','while فاضي اسمه busy waiting. السطرين الأخيرين مكانهم جوه class Program.','مفيش طباعة.'),
c('B: Increase x',false,r`static void Print1()
{
    for (int i = 0; i < 10; i++)
    {
        s1.Wait();
        Console.WriteLine("x" + x + "  " + Thread.CurrentThread.Name);
        x++;
        s1.Signal();
        Thread.Sleep(1000);
    }
}`,'يزود x عشر مرات.','الطباعة قبل الزيادة، و Sleep بعد Signal.','الترتيب بين الـ Threads مش مضمون.'),
c('C: Decrease x',false,r`static void Print2()
{
    for (int i = 0; i < 10; i++)
    {
        s1.Wait();
        Console.WriteLine("x" + x + "  " + Thread.CurrentThread.Name);
        x--;
        s1.Signal();
        Thread.Sleep(1000);
    }
}`,'يقلل x عشر مرات.','نفس القفل s1.','القيم المطبوعة حسب الجدولة.'),
c('D: Create and start both',false,r`static void Main(string[] args)
{
    Console.WriteLine("Main Thread Started");
    Thread t1 = new Thread(Print1)
    {
        Name = "Thread Print1..."
    };
    Thread t2 = new Thread(Print2)
    {
        Name = "Thread Print2..."
    };
    t1.Start();
    t2.Start();
    Console.WriteLine("Main Thread ended");
}`,'تشغيل الاتنين.','مفيش Join.','Main Thread ended ممكن يظهر والـ Threads لسه شغالة.')],
use:'تحديد عدد الاتصالات بقاعدة بيانات.', bad:['تنسى Signal','تعتبر MySemaphore آمن للإنتاج'], exam:['MySemaphore تعليمي: الفحص والتغيير مش atomic، فممكن اتنين يدخلوا سوا. في الحقيقة استخدم SemaphoreSlim أو lock'], trick:'حمام بمفتاح واحد: Wait خد المفتاح، Signal رجّعه.' },
{ n:'07', name:'Paging', desc:'ترجمة العنوان المنطقي لفعلي', sum:'الصفحة بتتحط في frame، والـ page table بيقول فين.',
goals:['تحسب page number و offset','تطلع العنوان الفعلي'],
fns:[['pageSize = 100','حجم الصفحة'],['pageTable = { 2, 4, 5, 1 }','الـ index هو الصفحة والقيمة الـ frame'],['pageNumber = logicalAddress / pageSize','قسمة صحيحة'],['offset = logicalAddress % pageSize','الباقي'],['frameNumber = pageTable[pageNumber]','البحث في الجدول'],['physicalAddress = (frameNumber * pageSize) + offset','العنوان الفعلي']],
formulas:['Page = Logical ÷ PageSize','Offset = Logical % PageSize','Physical = Frame × PageSize + Offset'],
codes:[c('Translate a logical address',true,r`using System;

class Paging
{
    static int pageSize = 100;
    static int[] pageTable = { 2, 4, 5, 1 };

    static void TranslateAddress(int logicalAddress)
    {
        int pageNumber = logicalAddress / pageSize;
        int offset = logicalAddress % pageSize;
        int frameNumber = pageTable[pageNumber];
        int physicalAddress = (frameNumber * pageSize) + offset;

        Console.WriteLine("Logical Address = " + logicalAddress);
        Console.WriteLine("Page Number = " + pageNumber);
        Console.WriteLine("Offset = " + offset);
        Console.WriteLine("Frame Number = " + frameNumber);
        Console.WriteLine("Physical Address = " + physicalAddress);
    }

    static void Main(string[] args)
    {
        TranslateAddress(250);
        Console.WriteLine("---------------");
        TranslateAddress(150);
    }
}`,'محاكاة حساب الترجمة (مش بيدير RAM حقيقية).','/ للصفحة، % للإزاحة، والجدول للـ frame.','250 → 550 و 150 → 450.')],
use:'ده أساس الـ virtual memory.', bad:['عنوان ≥ 400 يعمل IndexOutOfRangeException','عنوان سالب يطلع نتيجة غلط','تخلط page و frame'], exam:['الـ offset مش بيتغير في الترجمة'], trick:'الصفحة رقم العمارة القديمة، الـ frame الجديدة، ورقم الشقة (offset) زي ما هو.' }]
