import com.healthmarketscience.jackcess.*;
import java.io.*; import java.util.*;
public class ExportAccess {
  static String esc(Object o){ if(o==null) return ""; String s=o.toString(); 
    if(s.contains(",")||s.contains("\"")||s.contains("\n")||s.contains("\r")) s="\""+s.replace("\"","\"\"")+"\""; return s; }
  public static void main(String[] a) throws Exception {
    Database db = new DatabaseBuilder(new File(a[0])).setReadOnly(true).open();
    File out=new File(a[1]); out.mkdirs();
    for(String tn: db.getTableNames()){
      Table t=db.getTable(tn); List<String> cols=new ArrayList<>();
      for(Column c: t.getColumns()) cols.add(c.getName());
      String fn=tn.replaceAll("[^A-Za-z0-9_-]","_")+".csv";
      try(PrintWriter w=new PrintWriter(new OutputStreamWriter(new FileOutputStream(new File(out,fn)),"UTF-8"))){
        w.println(String.join(",",cols.stream().map(ExportAccess::esc).toList()));
        int n=0; for(Row r: t){ List<String> v=new ArrayList<>(); for(String c: cols) v.add(esc(r.get(c))); w.println(String.join(",",v)); n++; }
        System.out.println(tn+"\t"+n+"\t"+cols.size()+" cols");
      }
    }
    System.out.println("QUERIES: "+db.getQueries().size());
    for(var q: db.getQueries()) System.out.println("  Q "+q.getName());
    db.close();
  }
}
