package com.apnadda.gateway.filter;

import io.micrometer.tracing.Span;
import io.micrometer.tracing.TraceContext;
import io.micrometer.tracing.Tracer;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.ObjectProvider;
import org.springframework.beans.factory.support.StaticListableBeanFactory;
import org.springframework.cloud.gateway.filter.GatewayFilterChain;
import org.springframework.mock.http.server.reactive.MockServerHttpRequest;
import org.springframework.mock.web.server.MockServerWebExchange;
import reactor.core.publisher.Mono;

import java.lang.reflect.Proxy;
import java.util.concurrent.atomic.AtomicReference;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertNotNull;

class CorrelationIdFilterTest {

    @Test
    void usesActiveMicrometerTraceIdWhenSpanIsPresent() {
        String expectedTraceId = "4bf92f3577b34da6a3ce929d0e0e4736";
        Tracer tracer = stubTracerWithTraceId(expectedTraceId);

        StaticListableBeanFactory factory = new StaticListableBeanFactory();
        factory.addBean("tracer", tracer);
        ObjectProvider<Tracer> provider = factory.getBeanProvider(Tracer.class);

        CorrelationIdFilter filter = new CorrelationIdFilter(provider);
        MockServerWebExchange exchange = MockServerWebExchange.from(
                MockServerHttpRequest.get("/api/v1/catalog/products").build()
        );

        AtomicReference<String> forwardedHeader = new AtomicReference<>();
        GatewayFilterChain chain = ex -> {
            forwardedHeader.set(ex.getRequest().getHeaders().getFirst(CorrelationIdFilter.CORRELATION_ID_HEADER));
            return Mono.empty();
        };

        filter.filter(exchange, chain).block();

        assertEquals(expectedTraceId, forwardedHeader.get());
        assertEquals(expectedTraceId, exchange.getResponse().getHeaders().getFirst(CorrelationIdFilter.CORRELATION_ID_HEADER));
    }

    @Test
    void fallsBackToGeneratedUuidWhenNoTracerOrHeaderPresent() {
        StaticListableBeanFactory factory = new StaticListableBeanFactory();
        ObjectProvider<Tracer> provider = factory.getBeanProvider(Tracer.class);

        CorrelationIdFilter filter = new CorrelationIdFilter(provider);
        MockServerWebExchange exchange = MockServerWebExchange.from(
                MockServerHttpRequest.get("/api/v1/catalog/products").build()
        );

        AtomicReference<String> forwardedHeader = new AtomicReference<>();
        GatewayFilterChain chain = ex -> {
            forwardedHeader.set(ex.getRequest().getHeaders().getFirst(CorrelationIdFilter.CORRELATION_ID_HEADER));
            return Mono.empty();
        };

        filter.filter(exchange, chain).block();

        assertNotNull(forwardedHeader.get());
        assertFalse(forwardedHeader.get().isBlank());
        assertEquals(forwardedHeader.get(), exchange.getResponse().getHeaders().getFirst(CorrelationIdFilter.CORRELATION_ID_HEADER));
    }

    private static Tracer stubTracerWithTraceId(String traceId) {
        TraceContext traceContext = (TraceContext) Proxy.newProxyInstance(
                TraceContext.class.getClassLoader(),
                new Class<?>[]{TraceContext.class},
                (proxy, method, args) -> switch (method.getName()) {
                    case "traceId" -> traceId;
                    case "spanId" -> "00f067aa0ba902b7";
                    case "sampled" -> true;
                    default -> null;
                }
        );
        Span span = (Span) Proxy.newProxyInstance(
                Span.class.getClassLoader(),
                new Class<?>[]{Span.class},
                (proxy, method, args) -> "context".equals(method.getName()) ? traceContext : null
        );
        return (Tracer) Proxy.newProxyInstance(
                Tracer.class.getClassLoader(),
                new Class<?>[]{Tracer.class},
                (proxy, method, args) -> "currentSpan".equals(method.getName()) ? span : null
        );
    }
}
