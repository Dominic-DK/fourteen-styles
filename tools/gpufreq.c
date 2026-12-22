// GPU 가 어떤 클럭 상태에 얼마나 머물렀는지와 에너지를 읽는다(루트 권한 없이 IOReport). 표준입력으로 한 줄 올 때마다 지금까지의 누적을 한 줄 낸다.
#include <CoreFoundation/CoreFoundation.h>
#include <dlfcn.h>
#include <stdio.h>
#include <string.h>
typedef struct S*Sub;
int main(){void*h=dlopen("/usr/lib/libIOReport.dylib",RTLD_NOW);if(!h){printf("no lib %s\n",dlerror());return 1;}
 #define F(r,n,...) r(*n)(__VA_ARGS__)=dlsym(h,#n)
 F(CFMutableDictionaryRef,IOReportCopyChannelsInGroup,CFStringRef,CFStringRef,uint64_t,uint64_t,uint64_t);
 F(void,IOReportMergeChannels,CFDictionaryRef,CFDictionaryRef,CFTypeRef);
 F(Sub,IOReportCreateSubscription,void*,CFMutableDictionaryRef,CFMutableDictionaryRef*,uint64_t,CFTypeRef);
 F(CFDictionaryRef,IOReportCreateSamples,Sub,CFMutableDictionaryRef,CFTypeRef);
 F(int,IOReportStateGetCount,CFDictionaryRef);F(CFStringRef,IOReportStateGetNameForIndex,CFDictionaryRef,int);F(uint64_t,IOReportStateGetResidency,CFDictionaryRef,int);
 F(CFStringRef,IOReportChannelGetChannelName,CFDictionaryRef);F(CFStringRef,IOReportChannelGetSubGroup,CFDictionaryRef);F(CFStringRef,IOReportChannelGetGroup,CFDictionaryRef);F(CFStringRef,IOReportChannelGetUnitLabel,CFDictionaryRef);F(int64_t,IOReportSimpleGetIntegerValue,CFDictionaryRef,int);
 CFMutableDictionaryRef c=IOReportCopyChannelsInGroup(CFSTR("GPU Stats"),CFSTR("GPU Performance States"),0,0,0),e=IOReportCopyChannelsInGroup(CFSTR("Energy Model"),NULL,0,0,0);if(!c){puts("no channels");return 1;}if(e)IOReportMergeChannels(c,e,NULL);
 CFMutableDictionaryRef ch=CFDictionaryCreateMutableCopy(NULL,0,c),sub=NULL;Sub s=IOReportCreateSubscription(NULL,ch,&sub,0,NULL);if(!s){puts("no sub");return 1;}
 char line[64];setvbuf(stdout,NULL,_IOLBF,0);while(fgets(line,64,stdin)){CFDictionaryRef x=IOReportCreateSamples(s,sub,NULL);CFArrayRef a=CFDictionaryGetValue(x,CFSTR("IOReportChannels"));
  for(CFIndex i=0;i<CFArrayGetCount(a);i++){CFDictionaryRef d=CFArrayGetValueAtIndex(a,i);char n[128]="",g[128]="",u[32]="";CFStringGetCString(IOReportChannelGetChannelName(d),n,128,kCFStringEncodingUTF8);CFStringRef gg=IOReportChannelGetGroup(d);if(gg)CFStringGetCString(gg,g,128,kCFStringEncodingUTF8);
   if(!strcmp(g,"GPU Stats")&&!strcmp(n,"GPUPH")){int k=IOReportStateGetCount(d);for(int j=0;j<k;j++){char m[64]="";CFStringGetCString(IOReportStateGetNameForIndex(d,j),m,64,kCFStringEncodingUTF8);printf("%s=%llu ",m,IOReportStateGetResidency(d,j));}}
   else if(strstr(n,"GPU Energy")||!strcmp(n,"GPU")||!strcmp(n,"DRAM")||!strcmp(n,"DRAM0")){CFStringRef ul=IOReportChannelGetUnitLabel(d);if(ul)CFStringGetCString(ul,u,32,kCFStringEncodingUTF8);for(char*p=n;*p;p++)if(*p==' ')*p='_';for(char*p=u;*p;p++)if(*p==' ')*p=0;printf("%s[%s]=%lld ",n,u,IOReportSimpleGetIntegerValue(d,0));}}
  printf("\n");CFRelease(x);}
 return 0;}
